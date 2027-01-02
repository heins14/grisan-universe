-- Batch #221: unify native game rewards and convert original game score into Hall of Fame points.
-- Every native game keeps its original in-game score. The score conversion is additive:
-- 100 native score points = 1 Poin Universe, up to 50 conversion points per session.
-- Correct-answer, participation, objective, and personal-best rewards are never reduced.

create or replace function public.complete_native_universe_game_session(
  p_session_id uuid, p_player_id uuid, p_correct_count integer, p_total_questions integer,
  p_native_score integer, p_elapsed_ms integer, p_objective_completed boolean,
  p_completed_at timestamptz default now()
) returns jsonb
language plpgsql security definer set search_path to ''
as $function$
declare
  target public.universe_game_sessions%rowtype;
  previous_best integer;
  objective_bonus integer := 0;
  time_bonus integer := 0;
  score_bonus integer := 0;
  reward_points integer := 0;
begin
  select * into target from public.universe_game_sessions
  where id = p_session_id and player_id = p_player_id for update;
  if not found then raise exception 'game_session_not_found'; end if;

  if target.status = 'completed' then
    return jsonb_build_object(
      'sessionId', target.id, 'status', target.status,
      'correctCount', target.native_correct_count, 'totalQuestions', target.native_total_questions,
      'pointsAwarded', target.points_awarded,
      'objectiveBonus', case when target.objective_completed then 10 else 0 end,
      'timeBonus', target.time_bonus_awarded,
      'scoreBonus', least(50, floor(coalesce(target.native_score, 0)::numeric / 100)::integer),
      'nativeScore', target.native_score, 'elapsedMs', target.native_elapsed_ms,
      'duplicate', true, 'completedAt', target.completed_at
    );
  end if;

  if target.status <> 'active' or target.expires_at <= p_completed_at then
    raise exception 'game_session_not_active';
  end if;

  if target.game_slug not in (
    'dikejar-macan', 'charlie-sirkus-3d', 'aethelgard-edu-rpg',
    'aethelgard-edu-rpg-3d', 'legenda-pecahan-3d', 'tarik-tambang-3d',
    'tarik-tambang-3d-v2', 'kotak-ilmu-racing-v1', 'kotak-ilmu-racing-v2',
    'monopoli-edukasi-3d', 'ular-pecahan-fraction-io', 'serpentine-3d',
    'tantangan-ingatan'
  ) then raise exception 'native_game_not_supported'; end if;

  if p_correct_count is null or p_total_questions is null or p_correct_count < 0 or
     p_total_questions < 0 or p_correct_count > p_total_questions or p_total_questions > 20 or
     p_native_score is null or p_native_score < 0 or p_native_score > 1000000000 or
     p_elapsed_ms is null or p_elapsed_ms < 1 or p_elapsed_ms > 7200000 or
     p_objective_completed is null then
    raise exception 'invalid_native_game_metrics';
  end if;

  if p_objective_completed then
    objective_bonus := 10;
    select min(native_elapsed_ms) into previous_best
    from public.universe_game_sessions
    where player_id = target.player_id and game_slug = target.game_slug
      and season_id = target.season_id and status = 'completed'
      and objective_completed = true and native_elapsed_ms is not null and id <> target.id;
    if previous_best is null or p_elapsed_ms < previous_best then time_bonus := 10; end if;
  end if;

  -- Native score is additional, not a replacement for quiz effort.
  -- Keep the original score untouched and soften large values with a 100:1 ratio.
  score_bonus := least(50, floor(p_native_score::numeric / 100)::integer);
  reward_points := 10 + (p_correct_count * 10) + objective_bonus + time_bonus + score_bonus;

  update public.universe_game_sessions
  set status = 'completed', answers = '[]'::jsonb, correct_count = p_correct_count,
      native_score = p_native_score, native_correct_count = p_correct_count,
      native_total_questions = p_total_questions, native_elapsed_ms = p_elapsed_ms,
      objective_completed = p_objective_completed, time_bonus_awarded = time_bonus,
      points_awarded = reward_points, completed_at = p_completed_at
  where id = target.id;

  insert into public.player_point_events(
    player_id, points_delta, activity_type, reason, reference_key, season_id
  ) values (
    target.player_id, reward_points, 'universe_game',
    format('%s: 10 XP partisipasi + %s/%s benar + %s XP objective + %s XP rekor waktu + %s XP konversi skor game (100:1)',
      target.game_title, p_correct_count, p_total_questions, objective_bonus, time_bonus, score_bonus),
    'universe-game-native:' || target.id::text, target.season_id
  ) on conflict (reference_key) do nothing;

  return jsonb_build_object(
    'sessionId', target.id, 'status', 'completed', 'correctCount', p_correct_count,
    'totalQuestions', p_total_questions, 'pointsAwarded', reward_points,
    'participationPoints', 10, 'objectiveBonus', objective_bonus, 'timeBonus', time_bonus,
    'scoreBonus', score_bonus, 'nativeScore', p_native_score, 'elapsedMs', p_elapsed_ms,
    'completedAt', p_completed_at
  );
end;
$function$;

revoke all on function public.complete_native_universe_game_session(uuid, uuid, integer, integer, integer, integer, boolean, timestamptz)
  from public, anon, authenticated;
grant execute on function public.complete_native_universe_game_session(uuid, uuid, integer, integer, integer, integer, boolean, timestamptz)
  to service_role;

comment on function public.complete_native_universe_game_session(uuid, uuid, integer, integer, integer, integer, boolean, timestamptz)
  is 'Awards 10 participation XP, 10 XP per correct answer/pair, 10 XP for objective completion, 10 XP for a new personal-best time, plus converted native game score at 100:1 capped at 50 XP. Original native score remains stored separately.';
