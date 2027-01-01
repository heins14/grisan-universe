-- Batch #204: attach native completion sessions to existing standalone game files.
-- The HTML game sources remain untouched; the external adapter reports only the final result.
insert into public.universe_games
  (slug, title, description, launch_path, icon, sort_order, points_per_correct, question_pack)
values
  ('aethelgard-edu-rpg', 'Aethelgard Edu-RPG', 'Rekap penyelesaian misi dari game asli Aethelgard.', '/games/aethelgard-edu-rpg.html', '🧭', 47, 10,
   '[{"prompt":"Penyelesaian misi Aethelgard","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat game melaporkan penyelesaian misi."}]'::jsonb),
  ('tarik-tambang-3d', 'Tarik Tambang 3D', 'Rekap hasil pertandingan dari game asli Tarik Tambang 3D.', '/games/tarik-tambang-3d.html', '🪢', 48, 10,
   '[{"prompt":"Penyelesaian pertandingan Tarik Tambang","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat layar hasil pertandingan tampil."}]'::jsonb),
  ('kotak-ilmu-racing-v1', 'Kotak Ilmu Racing 3D — Versi 1', 'Rekap hasil balapan dari game asli Kotak Ilmu Racing V1.', '/games/kotak-ilmu-racing-3d.html', '🏎️', 49, 10,
   '[{"prompt":"Penyelesaian balapan Kotak Ilmu Racing V1","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat hasil balapan tampil."}]'::jsonb),
  ('kotak-ilmu-racing-v2', 'Kotak Ilmu Racing 3D — Versi 2', 'Rekap hasil balapan dari game asli Kotak Ilmu Racing V2.', '/games/kotak-ilmu-racing-3d-v2.html', '🏎️', 50, 10,
   '[{"prompt":"Penyelesaian balapan Kotak Ilmu Racing V2","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat hasil balapan tampil."}]'::jsonb),
  ('tarik-tambang-3d-v2', 'Tarik Tambang 3D — Versi 2', 'Rekap hasil pertandingan dari game asli Tarik Tambang 3D V2.', '/games/tarik-tambang-3d-v2.html', '🪢', 51, 10,
   '[{"prompt":"Penyelesaian pertandingan Tarik Tambang V2","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat layar pemenang tampil."}]'::jsonb),
  ('monopoli-edukasi-3d', 'Monopoli Edukasi 3D', 'Rekap hasil permainan dari game asli Monopoli Edukasi 3D.', '/games/monopoli-edukasi-3d.html', '🎲', 52, 10,
   '[{"prompt":"Penyelesaian permainan Monopoli Edukasi","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat tabel hasil akhir tampil."}]'::jsonb),
  ('ular-pecahan-fraction-io', 'Ular Pecahan — Fraction.io', 'Rekap skor akhir dari game asli Fraction.io.', '/games/ular-pecahan-fraction-io.html', '🐍', 53, 10,
   '[{"prompt":"Penyelesaian sesi Fraction.io","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat layar skor akhir tampil."}]'::jsonb),
  ('serpentine-3d', 'Serpentine 3D', 'Rekap skor akhir dari game asli Serpentine 3D.', '/games/serpentine-3d.html', '🐍', 54, 10,
   '[{"prompt":"Penyelesaian sesi Serpentine 3D","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan saat layar akhir permainan tampil."}]'::jsonb),
  ('tantangan-ingatan', 'Tantangan Ingatan', 'Rekap penyelesaian papan dari game asli Tantangan Ingatan.', '/games/tantangan-ingatan.html', '🧠', 55, 10,
   '[{"prompt":"Penyelesaian papan Tantangan Ingatan","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Reward diberikan setelah semua pasangan ditemukan."}]'::jsonb)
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
