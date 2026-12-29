# Batch #175 — Misi Pulau: virtual joystick untuk kontrol gerak

Tanggal: 29 Desember 2026  
Status: implementasi dan regression tests disiapkan; CI PR menunggu hasil.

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
