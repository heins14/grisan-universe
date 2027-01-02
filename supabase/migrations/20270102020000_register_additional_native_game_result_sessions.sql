-- Extend the native completion bridge to games whose finish states are explicit and stable.
-- Original HTML game files are intentionally not modified.
insert into public.universe_games
  (slug, title, description, launch_path, icon, sort_order, points_per_correct, question_pack)
values
  ('tarik-tambang-3d', 'Tarik Tambang 3D', 'Hasil akhir dari layar pemenang game asli.', '/games/tarik-tambang-3d.html', '🪢', 47, 10,
   '[{"prompt":"Penyelesaian ronde Tarik Tambang","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat layar hasil akhir ditampilkan."}]'::jsonb),
  ('monopoli-edukasi-3d', 'Monopoli Edukasi 3D', 'Hasil akhir permainan dari papan asli.', '/games/monopoli-edukasi-3d.html', '🎲', 48, 10,
   '[{"prompt":"Penyelesaian permainan Monopoli Edukasi","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat permainan mencapai layar hasil akhir."}]'::jsonb),
  ('ular-pecahan-fraction-io', 'Ular Pecahan — Fraction.io', 'Rekap skor akhir dari game asli Fraction.io.', '/games/ular-pecahan-fraction-io.html', '🐍', 49, 10,
   '[{"prompt":"Penyelesaian permainan Ular Pecahan","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat permainan menampilkan hasil akhir."}]'::jsonb),
  ('serpentine-3d', 'Serpentine 3D', 'Rekap skor akhir dari game asli Serpentine.', '/games/serpentine-3d.html', '🐍', 50, 10,
   '[{"prompt":"Penyelesaian permainan Serpentine","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat layar hasil akhir ditampilkan."}]'::jsonb),
  ('tantangan-ingatan', 'Tantangan Ingatan', 'Rekap penyelesaian seluruh pasangan dari game asli.', '/games/tantangan-ingatan.html', '🧠', 51, 10,
   '[{"prompt":"Penyelesaian seluruh pasangan Tantangan Ingatan","options":["Selesai","Belum selesai"],"answerIndex":0,"explanation":"Poin diberikan saat seluruh pasangan berhasil ditemukan."}]'::jsonb)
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
