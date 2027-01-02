-- Batch #218: transparent participation, answer and podium rewards.
-- Native standalone games report completion and keep their original score separately.
-- They receive the participation baseline; their unlike native score scales are not
-- misrepresented as quiz answers or compared across games.
update public.universe_games
set points_per_correct = 0, updated_at = now()
where slug in (
  'aethelgard-edu-rpg',
  'aethelgard-edu-rpg-3d',
  'legenda-pecahan-3d',
  'tarik-tambang-3d',
  'tarik-tambang-3d-v2',
  'kotak-ilmu-racing-v1',
  'kotak-ilmu-racing-v2',
  'monopoli-edukasi-3d',
  'ular-pecahan-fraction-io',
  'serpentine-3d',
  'tantangan-ingatan'
);

-- Every submitted casual-game result receives 10 participation XP, plus the
-- existing per-correct-answer rate. Grisan Circuit keeps its BOOST reward.

create or replace function public.complete_universe_game_session(
  p_session_id uuid,
  p_player_id uuid,
  p_answers jsonb,
  p_completed_at timestamptz default now()
) returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.universe_game_sessions%rowtype;
  question jsonb;
  answer_value jsonb;
  selected_index integer;
  correct_total integer := 0;
  question_index integer := 0;
  reward_points integer := 0;
begin
  select * into target
  from public.universe_game_sessions
  where id = p_session_id and player_id = p_player_id
  for update;

  if not found then raise exception 'game_session_not_found'; end if;

  if target.status = 'completed' then
    return jsonb_build_object(
      'sessionId', target.id, 'status', target.status,
      'correctCount', target.correct_count, 'totalQuestions', target.total_questions,
      'pointsAwarded', target.points_awarded, 'duplicate', true,
      'completedAt', target.completed_at
    );
  end if;

  if target.status <> 'active' or target.expires_at <= p_completed_at then
    raise exception 'game_session_not_active';
  end if;

  if jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) > target.total_questions then
    raise exception 'invalid_game_answers';
  end if;

  for question in
    select value from jsonb_array_elements(target.question_snapshot) as items(value)
  loop
    answer_value := p_answers -> question_index;
    if answer_value is not null then
      if jsonb_typeof(answer_value) <> 'number' then raise exception 'invalid_game_answer'; end if;
      selected_index := (answer_value #>> '{}')::integer;
      if selected_index < 0 or selected_index >= jsonb_array_length(question -> 'options') then
        raise exception 'invalid_game_answer';
      end if;
      if selected_index = (question ->> 'answerIndex')::integer then
        correct_total := correct_total + 1;
      end if;
    end if;
    question_index := question_index + 1;
  end loop;

  -- Participation is always rewarded; each verified correct answer adds XP.
  reward_points := 10 + correct_total * target.points_per_correct;

  update public.universe_game_sessions
  set status = 'completed',
      answers = p_answers,
      correct_count = correct_total,
      points_awarded = reward_points,
      completed_at = p_completed_at
  where id = target.id;

  insert into public.player_point_events(
    player_id, points_delta, activity_type, reason, reference_key, season_id
  )
  values (
    target.player_id, reward_points, 'universe_game',
    format('%s: 10 XP partisipasi + %s/%s jawaban benar', target.game_title, correct_total, target.total_questions),
    'universe-game:' || target.id::text, target.season_id
  )
  on conflict (reference_key) do nothing;

  return jsonb_build_object(
    'sessionId', target.id, 'status', 'completed',
    'correctCount', correct_total, 'totalQuestions', target.total_questions,
    'pointsAwarded', reward_points, 'participationPoints', 10,
    'completedAt', p_completed_at
  );
end;
$function$;
revoke all on function public.complete_universe_game_session(uuid, uuid, jsonb, timestamptz)
  from public, anon, authenticated;
grant execute on function public.complete_universe_game_session(uuid, uuid, jsonb, timestamptz)
  to service_role;

create or replace function public.complete_racing_attempt(
  p_attempt_id uuid,
  p_player_id uuid,
  p_expected_round smallint,
  p_correct_count smallint,
  p_boost smallint,
  p_completed_at timestamptz default now()
) returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.racing_attempts%rowtype;
  reward_points integer := 0;
  race_started_at timestamptz;
begin
  select * into target from public.racing_attempts
  where id = p_attempt_id and player_id = p_player_id for update;
  if not found or target.status <> 'active' or target.current_round <> p_expected_round then return false; end if;
  if p_expected_round <> 5 or p_correct_count < 0 or p_correct_count > 5 or p_boost < 0 or p_boost > 100 then
    raise exception 'invalid_racing_result';
  end if;
  if target.attempt_type <> 'qualification' then
    reward_points := 10 + p_correct_count * 10 + floor(p_boost::numeric / 10)::integer;
  end if;
  if target.attempt_type = 'race' and target.room_id is not null then
    select started_at into race_started_at from public.racing_rooms where id = target.room_id;
  end if;
  update public.racing_attempts
  set correct_count = p_correct_count, boost = p_boost, status = 'completed',
      completed_at = p_completed_at, updated_at = p_completed_at,
      elapsed_ms = greatest(0, floor(extract(epoch from (p_completed_at - coalesce(race_started_at, target.created_at))) * 1000)::bigint)
  where id = p_attempt_id;
  if reward_points > 0 then
    insert into public.player_point_events(player_id, points_delta, activity_type, reason, reference_key, season_id)
    values(p_player_id, reward_points, 'grisan_racing',
      format('Grisan Circuit: 10 XP partisipasi + %s/5 benar + BOOST %s%%', p_correct_count, p_boost),
      'racing:' || p_attempt_id::text, target.season_id)
    on conflict(reference_key) do nothing;
  end if;
  return true;
end;
$function$;
revoke all on function public.complete_racing_attempt(uuid, uuid, smallint, smallint, smallint, timestamptz)
  from public, anon, authenticated;
grant execute on function public.complete_racing_attempt(uuid, uuid, smallint, smallint, smallint, timestamptz)
  to service_role;

create or replace function public.award_failed_racing_attempt_effort(
  p_attempt_id uuid,
  p_player_id uuid
) returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target public.racing_attempts%rowtype;
  reward_points integer;
  inserted_rows integer := 0;
begin
  select * into target from public.racing_attempts
  where id = p_attempt_id and player_id = p_player_id for update;
  if not found or target.status <> 'failed' or target.attempt_type = 'qualification' then
    return jsonb_build_object('awarded', false, 'pointsAwarded', 0);
  end if;
  reward_points := 10 + greatest(0, target.correct_count) * 10 + floor(greatest(0, target.boost)::numeric / 10)::integer;
  insert into public.player_point_events(player_id, points_delta, activity_type, reason, reference_key, season_id)
  values(target.player_id, reward_points, 'grisan_racing',
    format('Grisan Circuit: 10 XP partisipasi + %s/5 benar + BOOST %s%% (percobaan berakhir)', target.correct_count, target.boost),
    'racing:' || target.id::text, target.season_id)
  on conflict(reference_key) do nothing;
  get diagnostics inserted_rows = row_count;
  return jsonb_build_object('awarded', inserted_rows > 0, 'pointsAwarded', reward_points);
end;
$function$;
revoke all on function public.award_failed_racing_attempt_effort(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.award_failed_racing_attempt_effort(uuid, uuid) to service_role;

create or replace function public.award_grisan_room_placement_points(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  target_room public.racing_rooms%rowtype;
  finished_count integer;
  inserted_count integer := 0;
begin
  select * into target_room from public.racing_rooms where id = p_room_id for update;
  if not found or target_room.game_slug <> 'grisan-circuit' or target_room.status <> 'finished' then
    return jsonb_build_object('awarded', false, 'reason', 'room_not_finished');
  end if;

  select count(*) into finished_count
  from public.racing_attempts
  where room_id = p_room_id and attempt_type = 'race' and status in ('completed', 'failed');
  if finished_count < 2 or exists (
    select 1 from public.racing_attempts
    where room_id = p_room_id and attempt_type = 'race' and status not in ('completed', 'failed')
  ) then
    return jsonb_build_object('awarded', false, 'reason', 'players_not_finished');
  end if;

  with ranked as (
    select id, player_id, season_id,
      row_number() over (
        order by correct_count desc, boost desc, elapsed_ms asc nulls last, completed_at asc, player_id asc
      ) as place
    from public.racing_attempts
    where room_id = p_room_id and attempt_type = 'race' and status = 'completed'
  ), prizes as (
    select player_id, season_id, place,
      case place when 1 then 15 when 2 then 10 when 3 then 5 else 0 end as bonus
    from ranked where place <= 3
  ), inserted as (
    insert into public.player_point_events(player_id, points_delta, activity_type, reason, reference_key, season_id)
    select player_id, bonus, 'grisan_racing_podium',
      case place when 1 then 'Grisan Circuit room: juara 1' when 2 then 'Grisan Circuit room: juara 2' else 'Grisan Circuit room: juara 3' end,
      'racing-room-podium:' || p_room_id::text || ':' || player_id::text,
      season_id
    from prizes where bonus > 0
    on conflict(reference_key) do nothing
    returning id
  )
  select count(*) into inserted_count from inserted;

  return jsonb_build_object('awarded', true, 'newAwards', inserted_count);
end;
$function$;
revoke all on function public.award_grisan_room_placement_points(uuid)
  from public, anon, authenticated;
grant execute on function public.award_grisan_room_placement_points(uuid) to service_role;
