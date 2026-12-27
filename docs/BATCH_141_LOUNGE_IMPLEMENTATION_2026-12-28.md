# Batch #141 — Lounge Clubhouse 3D Implementation (28 Desember 2026)

## Tujuan
Menerjemahkan blueprint visual Batch #141 ke kode nyata tanpa mengganti alur Lounge yang sudah dipakai pemain. Fokus tahap pertama adalah membuat halaman discovery memiliki lingkungan 3D yang kohesif, menjaga panel React tetap interaktif dan terbaca, serta menyamakan kapasitas daftar room dengan target 15.

## Source reconnaissance
- Route discovery dan room aktif: `app/lounge/page.tsx` → `app/lounge/room.tsx`.
- Scene 3D room aktif yang sudah ada: `app/components/three-world-scene.tsx`.
- Leaderboard/Hall of Fame: `app/lounge/leaderboard.tsx`, tetap memakai Edge Function `leaderboard`.
- Katalog game: `app/games/catalog.ts`; katalog room: `lib/games/room-catalog.json`.
- API room: `supabase/functions/racing-lobby/index.ts`.
- Style Lounge: `app/globals.css`.
- Arsip kode: `.github/workflows/code-archive.yml` dan `scripts/generate-code-archive.mjs`.

## Implementasi pada branch ini
1. Menambahkan `app/components/lounge-clubhouse-scene.tsx` sebagai satu scene Three.js dekoratif:
   - platform taman berlapis dan plaza pusat;
   - facade clubhouse dengan jendela;
   - tiga portal game fisik;
   - sofa dan meja sosial;
   - trophy wall dan podium;
   - Room Board dan kiosk chat;
   - welcome arch dan pepohonan perimeter.
2. Scene dipasang di halaman discovery Lounge melalui `app/lounge/room.tsx`; kontrol, teks, form, katalog, dan data tetap dirender React, bukan dibakar ke texture.
3. Panel discovery dan Hall of Fame diberi surface ivory semi-transparan, teks navy, breakpoint tablet/mobile, dan scene background yang tetap terlihat.
4. Edge Function `racing-lobby` mengembalikan hingga 15 room waiting yang berasal dari game allowlist. Query memfilter game yang didukung sebelum limit, sehingga room tak dikenal tidak menghabiskan slot hasil.
5. Regression test baru `scripts/lounge-visual-blueprint.test.mjs`; test katalog room ditambah verifikasi batas 15; test baru masuk ke `npm run test:games`.

## Alur lama yang dipertahankan
- Auth/profile lookup dan redirect login.
- Shared game catalog dan jalur Solo/Room.
- Create room, join by code, list waiting rooms, ready indicator, host start, leave, switch account.
- Realtime room snapshot/presence, chat ephemeral 120 karakter tanpa tautan.
- Hall of Fame tetap memakai sumber leaderboard dan season existing.
- Tidak mengubah schema/migration, RLS, season, scoring, atau game result semantics.

## Render dan lifecycle
- Pixel ratio cap: 1.1 mobile / 1.25 desktop.
- Antialias off, shadow map off, satu renderer, no postprocessing.
- Scene render berhenti saat document hidden; ResizeObserver dan visibility listener dilepas saat unmount.
- Geometri dan seluruh material termasuk glow portal dilepas saat unmount.
- Reduced-motion menghilangkan gerakan portal.

## Pengujian
- Regression source-contract ditambahkan untuk scene mounting, anchor lingkungan, render budget, visibility pause, resource cleanup, CSS mobile, dan daftar room maksimal 15; seluruh tes yang tercakup pada CI lulus.
- CI PR commit `d999644f88b08c0702a026c3f806a39acf45c7b0`: Mini Universe CI [#52181285751 SUCCESS](https://github.com/heins14/grisan-universe/actions/runs/52181285751) dan Supabase Functions CI [#52181285713 SUCCESS](https://github.com/heins14/grisan-universe/actions/runs/52181285713). `npm run test:games`: 346/346 lulus; Content Pack tests 4/4; validasi Content Pack, TypeScript check, Production build, dan type-check racing-lobby lulus.
- Browser visual desktop/mobile dan perangkat GPU fisik: belum diverifikasi pada tahap ini.
- Multiplayer Hub Games tetap hanya shared launch signal + sesi individual; batch ini tidak mengklaim gameplay state antar pemain sudah tersinkron.
- Global room-list realtime invalidation belum diimplementasikan; daftar masih menggunakan load/refresh yang tersedia.
- Kapasitas 15 pada API tidak sama dengan bukti load test 15 pemain.

## Risiko / pekerjaan lanjutan
- Scene ini merupakan tahap visual pertama untuk halaman discovery; panel room aktif (roster/chat/ready controls) masih memakai UI existing di atas ThreeWorldScene yang lebih sederhana.
- Perlu browser screenshot review pada 1440×900 dan 390×844, keyboard/focus test, WebGL fallback, console/network checks, dan repeated mount/unmount resource check.
- Perlu E2E alur awal→pilih game→buat room→akun kedua join→ready→start sesuai jenis game→chat→leave→rejoin. Untuk Hub Games, uji hanya launch consistency, bukan shared gameplay.
- Perlu audit lanjutan terhadap refresh room list global tanpa polling, serta reconnect/host handoff.

## Arsip dan deployment
- Branch: `design/lounge-visual-blueprint-batch-141`.
- PR: #141 (draft, implementasi sedang dilanjutkan).
- Tidak ada Preview deployment atau Production deployment pada batch ini.
- Code Archive belum diklaim selesai. Workflow archive hanya dipicu oleh push `main` atau workflow CI sukses di `main`; setelah merge, verifikasi artifact, ukuran, SHA-256, dan masa retensi sebelum status arsip dinyatakan selesai.
