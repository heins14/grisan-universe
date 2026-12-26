-- Batch #123: serialize Solo attempt creation with room membership changes.
-- The player advisory lock is shared by Solo start, room create, and room join.
-- This makes the preflight authoritative instead of relying on UI checks.

create or replace function public.start_racing_practice_attempt(
  p_player_id uuid,
  p_grade smallint,
  p_question jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_attempt public.racing_attempts%rowtype;
  created_attempt public.racing_attempts%rowtype;
  started_at timestamptz := now();
begin
  if p_grade is null or p_grade not in (3, 4, 5, 6) then raise exception 'invalid_grade'; end if;
  if jsonb_typeof(p_question) is distinct from 'object'
    or p_question ->> 'prompt' is null
    or p_question ->> 'answer' is null
    or jsonb_typeof(p_question -> 'choices') is distinct from 'array'
    or p_question ->> 'hint' is null
    or coalesce(p_question ->> 'grade', '') <> p_grade::text then
    raise exception 'invalid_practice_question';
  end if;
  if jsonb_array_length(p_question -> 'choices') <> 4 then
    raise exception 'invalid_practice_question';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_player_id::text, 0));

  -- An active room membership takes precedence over starting another Solo run.
  if exists (
    select 1
    from public.racing_room_players rp
    join public.racing_rooms r on r.id = rp.room_id
    where rp.player_id = p_player_id
      and r.status in ('waiting', 'starting', 'racing')
      and r.expires_at > now()
  ) then
    raise exception 'player_already_in_room';
  end if;

  select * into existing_attempt
  from public.racing_attempts
  where player_id = p_player_id and status = 'active'
  order by created_at desc
  limit 1
  for update;

  if found then
    if existing_attempt.room_id is null and existing_attempt.attempt_type = 'practice' then
      return jsonb_build_object('created', false, 'attempt', to_jsonb(existing_attempt));
    end if;
    raise exception 'player_has_active_attempt';
  end if;

  insert into public.racing_attempts(
    player_id, question, current_round, correct_count, boost,
    question_started_at, attempt_type
  )
  values (
    p_player_id, p_question, 1, 0, 0, started_at, 'practice'
  )
  returning * into created_attempt;

  return jsonb_build_object('created', true, 'attempt', to_jsonb(created_attempt));
end;
$$;

revoke all on function public.start_racing_practice_attempt(uuid, smallint, jsonb)
  from public, anon, authenticated;
grant execute on function public.start_racing_practice_attempt(uuid, smallint, jsonb)
  to service_role;

-- Room creation and joining reject an unfinished Solo practice before the
-- player is admitted. Both serialize against the Solo-start RPC above.
create or replace function public.create_racing_room(
  p_room_code text,
  p_host_player_id uuid,
  p_grade smallint default 3
)
returns uuid
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
declare
  new_room_id uuid;
begin
  if p_room_code !~ '^[A-HJ-NP-Z2-9]{6}$' then raise exception 'invalid_room_code'; end if;
  if p_grade not in (3, 4, 5, 6) then raise exception 'invalid_grade'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_host_player_id::text, 0));
  if exists (
    select 1 from public.racing_room_players where player_id = p_host_player_id
  ) then
    raise exception 'already_in_room';
  end if;
  if exists (
    select 1 from public.racing_attempts
    where player_id = p_host_player_id and status = 'active'
      and room_id is null and attempt_type = 'practice'
  ) then
    raise exception 'active_solo_attempt';
  end if;

  insert into public.racing_rooms(room_code, host_player_id, grade, max_players)
  values (p_room_code, p_host_player_id, p_grade, 15)
  returning id into new_room_id;

  insert into public.racing_room_players(room_id, player_id)
  values (new_room_id, p_host_player_id);

  return new_room_id;
exception
  when unique_violation then return null;
end;
$$;

create or replace function public.create_racing_room(
  p_room_code text,
  p_host_player_id uuid,
  p_grade smallint,
  p_game_slug text
)
returns uuid
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
declare
  new_room_id uuid;
begin
  if p_room_code !~ '^[A-HJ-NP-Z2-9]{6}$' then raise exception 'invalid_room_code'; end if;
  if p_grade not in (3, 4, 5, 6) then raise exception 'invalid_grade'; end if;
  if p_game_slug not in ('grisan-circuit', 'misi-pulau', 'dikejar-macan', 'charlie-sirkus-3d') then
    raise exception 'invalid_game';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_host_player_id::text, 0));
  if exists (
    select 1 from public.racing_room_players where player_id = p_host_player_id
  ) then
    raise exception 'already_in_room';
  end if;
  if exists (
    select 1 from public.racing_attempts
    where player_id = p_host_player_id and status = 'active'
      and room_id is null and attempt_type = 'practice'
  ) then
    raise exception 'active_solo_attempt';
  end if;

  insert into public.racing_rooms(room_code, host_player_id, grade, max_players, game_slug)
  values (p_room_code, p_host_player_id, p_grade, 15, p_game_slug)
  returning id into new_room_id;

  insert into public.racing_room_players(room_id, player_id)
  values (new_room_id, p_host_player_id);

  return new_room_id;
exception
  when unique_violation then return null;
end;
$$;

create or replace function public.join_racing_room(p_room_id uuid, p_player_id uuid)
returns text
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
declare
  target_room public.racing_rooms%rowtype;
  member_count integer;
begin
  -- Lock order: room row, then player advisory lock. leave_racing_room follows
  -- the same order so concurrent join/leave cannot deadlock on this pair.
  select * into target_room
  from public.racing_rooms
  where id = p_room_id
  for update;
  if not found then return 'not_found'; end if;
  if target_room.status <> 'waiting' or target_room.expires_at <= now() then return 'closed'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_player_id::text, 0));

  if exists (
    select 1 from public.racing_room_players
    where room_id = p_room_id and player_id = p_player_id
  ) then return 'already_joined'; end if;
  if exists (
    select 1 from public.racing_room_players rp
    join public.racing_rooms r on r.id = rp.room_id
    where rp.player_id = p_player_id
      and r.status in ('waiting', 'starting', 'racing')
      and r.expires_at > now()
  ) then return 'already_in_room'; end if;
  if exists (
    select 1 from public.racing_attempts
    where player_id = p_player_id and status = 'active'
      and room_id is null and attempt_type = 'practice'
  ) then return 'active_solo_attempt'; end if;

  select count(*) into member_count
  from public.racing_room_players
  where room_id = p_room_id;
  if member_count >= target_room.max_players then return 'full'; end if;

  insert into public.racing_room_players(room_id, player_id)
  values (p_room_id, p_player_id);
  return 'joined';
end;
$$;

-- Match the room-first lock order used by join and room start.
create or replace function public.leave_racing_room(p_room_id uuid, p_player_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_room public.racing_rooms%rowtype;
  next_host uuid;
  leave_time timestamptz := now();
begin
  select * into target_room
  from public.racing_rooms
  where id = p_room_id
  for update;
  if not found then return 'not_found'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_player_id::text, 0));

  if not exists (
    select 1 from public.racing_room_players
    where room_id = p_room_id and player_id = p_player_id
  ) then return 'not_member'; end if;

  update public.racing_attempts
  set status = 'failed',
      completed_at = leave_time,
      updated_at = leave_time,
      elapsed_ms = greatest(
        0,
        floor(extract(epoch from (
          leave_time - coalesce(
            case when attempt_type = 'race' then target_room.started_at else null end,
            created_at
          )
        )) * 1000)::bigint
      )
  where room_id = p_room_id
    and player_id = p_player_id
    and attempt_type in ('qualification', 'race')
    and status = 'active';

  delete from public.racing_room_players
  where room_id = p_room_id and player_id = p_player_id;

  if target_room.host_player_id = p_player_id then
    select player_id into next_host
    from public.racing_room_players
    where room_id = p_room_id
    order by joined_at asc, player_id asc
    limit 1;

    if next_host is null then
      delete from public.racing_rooms where id = p_room_id;
      return 'room_deleted';
    end if;

    update public.racing_rooms
    set host_player_id = next_host, updated_at = leave_time
    where id = p_room_id;
  end if;

  if target_room.status in ('starting', 'racing')
    and exists (
      select 1 from public.racing_attempts
      where room_id = p_room_id and attempt_type = 'race'
    )
    and not exists (
      select 1 from public.racing_attempts
      where room_id = p_room_id and attempt_type = 'race' and status = 'active'
    ) then
    update public.racing_rooms
    set status = 'finished', updated_at = leave_time
    where id = p_room_id and status in ('starting', 'racing');
  end if;

  return 'left';
end;
$$;

revoke all on function public.join_racing_room(uuid, uuid) from public, anon, authenticated;
grant execute on function public.join_racing_room(uuid, uuid) to service_role;
revoke all on function public.leave_racing_room(uuid, uuid) from public, anon, authenticated;
grant execute on function public.leave_racing_room(uuid, uuid) to service_role;
