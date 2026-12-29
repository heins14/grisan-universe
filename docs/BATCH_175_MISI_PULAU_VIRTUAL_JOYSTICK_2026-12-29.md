# Batch #175 — Misi Pulau: virtual joystick untuk kontrol gerak

Tanggal: 29 Desember 2026  
Status: merged ke main; PR CI dan Main CI SUCCESS; Code Archive tersimpan.

## Tujuan
Mengganti panel tombol arah sentuh dengan joystick virtual yang lebih mudah untuk menggerakkan karakter 3D. Prinsip gerak kamera-relatif yang sudah ada tetap dipakai.

## Perubahan
- Joystick melacak pointer dengan pointer capture; posisi knob dibatasi di dalam area kontrol.
- Input radial memakai dead zone agar sentuhan kecil tidak membuat karakter bergerak sendiri, serta mempertahankan kekuatan analog untuk gerak pelan/cepat.
- Arah joystick dihitung relatif terhadap arah kamera aktual, bukan arah hadap avatar.
- Joystick otomatis dilepas dan dinetralkan saat pointerup, pointercancel, kehilangan pointer capture, blur, pause/disabled, atau teardown komponen.
- Input manual joystick/keyboard membatalkan target tap-to-move; tap-to-move tetap tersedia.
- Keyboard WASD dan tombol panah tetap dipertahankan sebagai alternatif desktop/aksesibilitas.
- Batas pulau, tabrakan pohon, checkpoint, aktivitas, kamera, sistem skor, save checkpoint, multiplayer, dan alur 20 soal tidak diubah.
- Tidak ada perubahan Supabase, Realtime, schema, migration, RPC, frekuensi checkpoint, atau hasil pemain.

## Regression coverage
File `scripts/misi-pulau-world.test.mjs`:
- Dead zone, analog magnitude, arah diagonal, dan input tidak valid.
- Pointer capture, drag, release/cancel, reset, dan cleanup listener.
- Pergerakan tetap camera-relative dan membatalkan tap target saat input manual.
- Alternatif WASD/panah tetap ada.
- Ukuran joystick mobile dan safe-area; tidak ada selector D-pad lama.
- Suite Misi Pulau yang sudah ada tetap mencakup checkpoint, collision/bounds, tap-to-move, camera follow, pause/resume, result save, aktivitas, dan alur finish.

Tes otomatis dan hasil CI akan dicatat setelah workflow PR selesai. Pemeriksaan visual WebGL dan kontrol di HP tetap verifikasi terpisah.


## Hasil CI dan arsip
- PR [#174](https://github.com/heins14/grisan-universe/pull/174) merged squash; merge commit `cc5d0742698834590e59dd26db24510c420194a8`.
- PR CI [#1349](https://github.com/heins14/grisan-universe/actions/runs/52446416065) SUCCESS; Main CI [#1350](https://github.com/heins14/grisan-universe/actions/runs/52446514333) SUCCESS.
- Seluruh 413 game/core/regression tests lulus; Content Pack tests, validasi Content Pack, TypeScript check, dan Production build juga lulus.
- Code Archive [run #1929](https://github.com/heins14/grisan-universe/actions/runs/52446514278) SUCCESS; artifact `18113996461`, ukuran 1.032.687 byte, SHA-256 `0d6ebca283c8df864887636fdef70f0960a7123c4a2c32bbfe87da68ebac91a8`, retensi sampai 29 Maret 2027. Arsip bersumber dari merge commit yang sama.
- Tidak ada perubahan Supabase/database/Realtime.
- Production deployment Vercel `dpl_SwApe3QBFim3Kwpj7zs938fbZB4Q` berhasil mencapai READY dari commit `be1ff91631e4a79e86a8b717056b2accab22f398`; alias aktif `https://mini-universe.vercel.app` dan `https://grisan-universe-heins14-6684.vercel.app`.
- Visual QA WebGL dan joystick di HP nyata masih pending; tidak dianggap lulus oleh CI.
