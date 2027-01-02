-- Disposable local-database integration assertions for Misi Pulau run lifecycle.
-- The surrounding transaction is rolled back; no test users, scores, or checkpoints remain.
begin;

do $$
declare
  test_player uuid := gen_random_uuid();
  first_run uuid := gen_random_uuid();
  next_run uuid := gen_random_uuid();
  first_checkpoint jsonb;
  next_checkpoint jsonb;
  result jsonb;
  duplicate_result jsonb;
  room_result jsonb;
  room_duplicate jsonb;
  error_message text;
  checkpoint_count integer;
  point_event_count integer;
  room_event_count integer;
  ledger_points integer;
  started_at_ms bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if not exists (select 1 from public.universe_seasons where status='active') then
    raise exception 'integration_failed: active season seed is missing';
  end if;

  insert into auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) values (
    test_player, 'authenticated', 'authenticated',
    test_player::text || '@misi124.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()
  );
  insert into public.game_profiles(id, username, display_name)
  values (test_player, 'misi124_player', 'Misi Pulau Batch 124');

  perform set_config('request.jwt.claim.sub', test_player::text, true);

  first_checkpoint := jsonb_build_object(
    'version', 2,
    'matchId', first_run,
    'position', jsonb_build_object('x', 0, 'z', 0, 'rotation', 0),
    'completedQuestionIds', jsonb_build_array(
      'soal-01','soal-02','soal-03','soal-04','soal-05',
      'soal-06','soal-07','soal-08','soal-09','soal-10',
      'soal-11','soal-12','soal-13','soal-14','soal-15'
    ),
    'wrongAnswers', 1,
    'startedAt', started_at_ms
  );
  next_checkpoint := jsonb_set(first_checkpoint, '{matchId}', to_jsonb(next_run::text));

  -- A checkpoint is stored for the in-progress Solo run.
  result := public.save_misi_pulau_checkpoint(first_checkpoint);
  if result ->> 'saved' is distinct from 'true' then
    raise exception 'integration_failed: initial Misi Pulau checkpoint was not saved';
  end if;
  select count(*) into checkpoint_count from public.misi_pulau_progress
  where player_id=test_player and match_id=first_run;
  if checkpoint_count <> 1 then
    raise exception 'integration_failed: initial checkpoint row is missing';
  end if;

  -- Deactivating the game blocks new starts, but an already-started run can finish.
  update public.universe_games set is_active=false where slug='misi-pulau';
  result := public.record_misi_pulau_result(first_run, 120000, 20, 20, 1, 'solo');
  if result ->> 'ok' is distinct from 'true' or result ->> 'duplicate' is distinct from 'false' then
    raise exception 'integration_failed: active run could not save its result after deactivation';
  end if;

  -- Result save clears its checkpoint; a retry is idempotent and cannot recreate it.
  duplicate_result := public.record_misi_pulau_result(first_run, 120000, 20, 20, 1, 'solo');
  if duplicate_result ->> 'duplicate' is distinct from 'true' then
    raise exception 'integration_failed: duplicate Misi Pulau result was not recognized';
  end if;
  select count(*) into checkpoint_count from public.misi_pulau_progress
  where player_id=test_player and match_id=first_run;
  if checkpoint_count <> 0 then
    raise exception 'integration_failed: completed run checkpoint was not cleared';
  end if;

  begin
    perform public.save_misi_pulau_checkpoint(first_checkpoint);
    raise exception 'integration_failed: completed run checkpoint was accepted again';
  exception when others then
    get stacked diagnostics error_message = message_text;
    if error_message <> 'misi_pulau_run_already_completed' then raise; end if;
  end;

  -- A newer run may be saved while the old result is retried; the old retry must
  -- delete only its own checkpoint and preserve the newer run.
  update public.universe_games set is_active=true where slug='misi-pulau';
  result := public.save_misi_pulau_checkpoint(next_checkpoint);
  if result ->> 'saved' is distinct from 'true' then
    raise exception 'integration_failed: new run checkpoint was not saved';
  end if;
  update public.universe_games set is_active=false where slug='misi-pulau';
  perform public.record_misi_pulau_result(first_run, 120000, 20, 20, 1, 'solo');
  select count(*) into checkpoint_count from public.misi_pulau_progress
  where player_id=test_player and match_id=next_run;
  if checkpoint_count <> 1 then
    raise exception 'integration_failed: retry of old result deleted the newer checkpoint';
  end if;

  select count(*) into point_event_count from public.player_point_events
  where reference_key = 'misi-pulau:' || test_player::text || ':' || first_run::text;
  if point_event_count <> 1 then
    raise exception 'integration_failed: duplicate result created % point events', point_event_count;
  end if;
  if (select points_delta from public.player_point_events where reference_key = 'misi-pulau:' || test_player::text || ':' || first_run::text) <> 371 then
    raise exception 'integration_failed: Solo ledger amount does not match the legacy time/error formula';
  end if;

  -- The room-mode record is a separate completed run, and the same ledger key
  -- protects retries. The overall season total must equal the player's history sum.
  room_result := public.record_misi_pulau_result(next_run, 180000, 20, 20, 2, 'room');
  if room_result ->> 'ok' is distinct from 'true' or room_result ->> 'duplicate' is distinct from 'false' then
    raise exception 'integration_failed: room-mode Misi Pulau result was not recorded';
  end if;
  room_duplicate := public.record_misi_pulau_result(next_run, 180000, 20, 20, 2, 'room');
  if room_duplicate ->> 'duplicate' is distinct from 'true' then
    raise exception 'integration_failed: room-mode duplicate result was not idempotent';
  end if;
  if (select mode from public.misi_pulau_records where player_id=test_player and run_id=next_run) <> 'room' then
    raise exception 'integration_failed: room mode was not preserved in mission history';
  end if;
  select count(*),coalesce(sum(points_delta),0) into room_event_count,ledger_points
  from public.player_point_events where player_id=test_player and season_id=(select id from public.universe_seasons where status='active');
  if room_event_count <> 2 or ledger_points <> 725 then
    raise exception 'integration_failed: season ledger/history sum mismatch, rows %, points %', room_event_count,ledger_points;
  end if;
  if (select count(*) from public.player_point_events where reference_key='misi-pulau:'||test_player::text||':'||next_run::text) <> 1 then
    raise exception 'integration_failed: room result retry created a duplicate ledger event';
  end if;
end;
$$;

rollback;
