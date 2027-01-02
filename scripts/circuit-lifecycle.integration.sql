-- Disposable local-database integration assertions for Batch #123.
-- The surrounding transaction is rolled back; no persistent test users or rooms remain.
begin;

do $$
declare
  solo_player uuid := gen_random_uuid();
  room_host uuid := gen_random_uuid();
  room_guest uuid := gen_random_uuid();
  solo_attempt_id uuid;
  test_room_id uuid;
  podium_room_id uuid;
  podium_host_attempt uuid;
  podium_guest_attempt uuid;
  podium_start jsonb;
  podium_awards jsonb;
  podium_event_count integer;
  podium_points integer;
  first_start jsonb;
  retry_start jsonb;
  room_question jsonb := jsonb_build_object(
    'prompt', '2 × 2 = ?',
    'answer', 4,
    'choices', jsonb_build_array(4, 3, 5, 6),
    'hint', 'Dua kelompok berisi dua.',
    'grade', 3
  );
  solo_question jsonb := jsonb_build_object(
    'prompt', '3 × 4 = ?',
    'answer', 12,
    'choices', jsonb_build_array(12, 10, 14, 16),
    'hint', 'Tiga kelompok berisi empat.',
    'grade', 3
  );
  join_result text;
  completed boolean;
  point_event_count integer;
  race_attempt_count integer;
  error_message text;
begin
  insert into auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) values
    (solo_player, 'authenticated', 'authenticated', solo_player::text || '@batch123.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (room_host, 'authenticated', 'authenticated', room_host::text || '@batch123.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (room_guest, 'authenticated', 'authenticated', room_guest::text || '@batch123.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now());

  insert into public.game_profiles(id, username, display_name)
  values
    (solo_player, 'batch123_solo', 'Batch 123 Solo'),
    (room_host, 'batch123_host', 'Batch 123 Host'),
    (room_guest, 'batch123_guest', 'Batch 123 Guest');

  -- First Solo start creates exactly one attempt; a retry returns that same attempt.
  first_start := public.start_racing_practice_attempt(solo_player, 3::smallint, solo_question);
  retry_start := public.start_racing_practice_attempt(solo_player, 3::smallint, solo_question);
  if first_start ->> 'created' is distinct from 'true' then
    raise exception 'integration_failed: first Solo start did not create an attempt';
  end if;
  if retry_start ->> 'created' is distinct from 'false'
    or retry_start #>> '{attempt,id}' <> first_start #>> '{attempt,id}' then
    raise exception 'integration_failed: Solo retry did not return the original attempt';
  end if;
  solo_attempt_id := (first_start #>> '{attempt,id}')::uuid;

  -- A player with active Solo practice cannot join or host a room.
  test_room_id := public.create_racing_room('ABC234', room_host, 3::smallint, 'grisan-circuit');
  join_result := public.join_racing_room(test_room_id, solo_player);
  if join_result <> 'active_solo_attempt' then
    raise exception 'integration_failed: active Solo player joined a room (%).', join_result;
  end if;

  begin
    perform public.create_racing_room('DEF234', solo_player, 3::smallint, 'grisan-circuit');
    raise exception 'integration_failed: active Solo player created a room';
  exception when others then
    get stacked diagnostics error_message = message_text;
    if error_message <> 'active_solo_attempt' then raise; end if;
  end;

  join_result := public.join_racing_room(test_room_id, room_guest);
  if join_result <> 'joined' then
    raise exception 'integration_failed: room guest could not join (%).', join_result;
  end if;

  -- Room start creates one attempt per member; retries return the same session.
  first_start := public.start_racing_room(
    test_room_id,
    room_host,
    jsonb_build_object(room_host::text, room_question, room_guest::text, room_question)
  );
  retry_start := public.start_racing_room(
    test_room_id,
    room_host,
    jsonb_build_object(room_host::text, room_question, room_guest::text, room_question)
  );
  if first_start ->> 'status' <> 'starting' or retry_start ->> 'status' <> 'starting' then
    raise exception 'integration_failed: room session did not remain in starting state';
  end if;
  select count(*) into race_attempt_count
  from public.racing_attempts
  where racing_attempts.room_id = test_room_id and attempt_type = 'race';
  if race_attempt_count <> 2 or jsonb_array_length(retry_start -> 'attempts') <> 2 then
    raise exception 'integration_failed: room retry duplicated or lost race attempts';
  end if;

  -- Completion is idempotent: a duplicate completion cannot issue a second reward.
  update public.racing_attempts
  set current_round = 5, correct_count = 4, boost = 70
  where id = solo_attempt_id and status = 'active';
  completed := public.complete_racing_attempt(solo_attempt_id, solo_player, 5::smallint, 4::smallint, 70::smallint, now());
  if completed is distinct from true then
    raise exception 'integration_failed: first Solo completion did not succeed';
  end if;
  completed := public.complete_racing_attempt(solo_attempt_id, solo_player, 5::smallint, 4::smallint, 70::smallint, now());
  if completed is distinct from false then
    raise exception 'integration_failed: duplicate Solo completion was not rejected';
  end if;
  select count(*) into point_event_count
  from public.player_point_events
  where reference_key = 'racing:' || solo_attempt_id::text;
  if point_event_count <> 1 then
    raise exception 'integration_failed: point ledger contains % rows for one attempt', point_event_count;
  end if;
  if (select points_delta from public.player_point_events where reference_key = 'racing:' || solo_attempt_id::text) <> 57 then
    raise exception 'integration_failed: Solo ledger does not match 10 participation + 4 correct + 70 BOOST';
  end if;

  -- Leave closes active room attempts and keeps the room lifecycle consistent.
  if public.leave_racing_room(test_room_id, room_host) <> 'left' then
    raise exception 'integration_failed: host could not leave active room';
  end if;
  if public.leave_racing_room(test_room_id, room_guest) <> 'room_deleted' then
    raise exception 'integration_failed: final member did not close the room';
  end if;
  if exists (
    select 1 from public.racing_attempts
    where player_id in (room_host, room_guest) and status = 'active'
  ) then
    raise exception 'integration_failed: leaving the room orphaned an active attempt';
  end if;

  -- A second room exercises the full result -> base ledger -> podium ledger path.
  podium_room_id := public.create_racing_room('GHI234', room_host, 3::smallint, 'grisan-circuit');
  join_result := public.join_racing_room(podium_room_id, room_guest);
  if join_result <> 'joined' then raise exception 'integration_failed: podium guest could not join'; end if;
  podium_start := public.start_racing_room(
    podium_room_id, room_host,
    jsonb_build_object(room_host::text, room_question, room_guest::text, room_question)
  );
  if podium_start ->> 'status' <> 'starting' then raise exception 'integration_failed: podium room did not start'; end if;
  select id into podium_host_attempt from public.racing_attempts where room_id=podium_room_id and player_id=room_host and attempt_type='race';
  select id into podium_guest_attempt from public.racing_attempts where room_id=podium_room_id and player_id=room_guest and attempt_type='race';
  update public.racing_attempts set current_round=5 where id in (podium_host_attempt,podium_guest_attempt);
  if public.complete_racing_attempt(podium_host_attempt,room_host,5::smallint,4::smallint,70::smallint,now()) is distinct from true then
    raise exception 'integration_failed: podium host result did not complete';
  end if;
  if public.complete_racing_attempt(podium_guest_attempt,room_guest,5::smallint,3::smallint,80::smallint,now()) is distinct from true then
    raise exception 'integration_failed: podium guest result did not complete';
  end if;
  update public.racing_rooms set status='finished' where id=podium_room_id;
  podium_awards := public.award_grisan_room_placement_points(podium_room_id);
  if podium_awards ->> 'awarded' is distinct from 'true' or podium_awards ->> 'newAwards' is distinct from '2' then
    raise exception 'integration_failed: first podium ledger award failed (%).', podium_awards;
  end if;
  podium_awards := public.award_grisan_room_placement_points(podium_room_id);
  if podium_awards ->> 'newAwards' is distinct from '0' then
    raise exception 'integration_failed: duplicate podium call issued another reward';
  end if;
  select count(*),coalesce(sum(points_delta),0) into podium_event_count,podium_points
  from public.player_point_events
  where reference_key like 'racing-room-podium:' || podium_room_id::text || ':%';
  if podium_event_count <> 2 or podium_points <> 25 then
    raise exception 'integration_failed: podium ledger mismatch, rows %, points %', podium_event_count,podium_points;
  end if;
  if (select points_delta from public.player_point_events where reference_key='racing-room-podium:'||podium_room_id::text||':'||room_host::text) <> 15
     or (select points_delta from public.player_point_events where reference_key='racing-room-podium:'||podium_room_id::text||':'||room_guest::text) <> 10 then
    raise exception 'integration_failed: podium order/bonus does not match race results';
  end if;
end;
$$;

rollback;
