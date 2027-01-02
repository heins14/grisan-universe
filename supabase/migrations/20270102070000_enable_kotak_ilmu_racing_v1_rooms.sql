-- Enable Kotak Ilmu Racing 3D V1 and V2 in the existing shared-start / individual-round Lounge flow.
-- Each player races on their own local track; score, coins, quiz checkpoint and status are shared.
alter table public.racing_rooms
  drop constraint if exists racing_rooms_game_slug_check;

alter table public.racing_rooms
  add constraint racing_rooms_game_slug_check
  check (game_slug in ('grisan-circuit', 'misi-pulau', 'dikejar-macan', 'charlie-sirkus-3d', 'serpentine-3d', 'ular-pecahan-fraction-io', 'tantangan-ingatan', 'kotak-ilmu-racing-v1', 'kotak-ilmu-racing-v2'));

create or replace function public.create_racing_room(
  p_room_code text,
  p_host_player_id uuid,
  p_grade smallint,
  p_game_slug text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  new_room_id uuid;
begin
  if p_room_code !~ '^[A-HJ-NP-Z2-9]{6}$' then
    raise exception 'invalid_room_code';
  end if;
  if p_grade not in (3, 4, 5, 6) then
    raise exception 'invalid_grade';
  end if;
  if p_game_slug not in ('grisan-circuit', 'misi-pulau', 'dikejar-macan', 'charlie-sirkus-3d', 'serpentine-3d', 'ular-pecahan-fraction-io', 'tantangan-ingatan', 'kotak-ilmu-racing-v1', 'kotak-ilmu-racing-v2') then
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
$function$;

revoke all on function public.create_racing_room(text, uuid, smallint, text)
  from public, anon, authenticated;
grant execute on function public.create_racing_room(text, uuid, smallint, text)
  to service_role;
