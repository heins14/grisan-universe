-- Batch #205: keep Aethelgard 2D on its original standalone question-bank flow.
-- Its original game remains in the static catalog; no native result session is enabled.
update public.universe_games
set is_active = false,
    updated_at = now()
where slug = 'aethelgard-edu-rpg';
