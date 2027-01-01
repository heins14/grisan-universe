alter table public.universe_game_sessions
  add column if not exists native_score integer not null default 0
  check (native_score >= 0);

-- Native game completion sessions: score the original game completion event without rewriting game source.
insert into public.universe_games
  (slug, title, description, launch_path, icon, sort_order, points_per_correct, question_pack)
values
  (
    'aethelgard-edu-rpg-3d',
    'Aethelgard Edu-RPG 3D',
    'Rekap misi utama dari game asli Aethelgard 3D.',
    '/games/aethelgard-edu-rpg-3d.html',
    '🏰',
    45,
    10,
    '[{"prompt":"Penyelesaian misi utama Aethelgard","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat game melaporkan misi utama selesai."}]'::jsonb
  ),
  (
    'legenda-pecahan-3d',
    'Legenda Pecahan 3D',
    'Rekap hasil pertandingan dari game asli Legenda Pecahan 3D.',
    '/games/legenda-pecahan-3d.html',
    '🍰',
    46,
    10,
    '[{"prompt":"Penyelesaian pertandingan Legenda Pecahan","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat game melaporkan pertandingan selesai."}]'::jsonb
  )
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    launch_path = excluded.launch_path,
    icon = excluded.icon,
    is_active = true,
    sort_order = excluded.sort_order,
    points_per_correct = excluded.points_per_correct,
    question_pack = excluded.question_pack,
    updated_at = now();
