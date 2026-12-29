# Batch #172 — Serpentine 3D: Pemulihan WebGL

Tanggal: 29 Desember 2026  
PR: [#171](https://github.com/heins14/grisan-universe/pull/171)  
Merge commit: `9b4ffcadeec649bc7b5ed958af9a0beb4eafcbb7`

## Temuan
Serpentine belum menangani event kehilangan/pemulihan konteks WebGL. Jika GPU/browser kehilangan konteks, tampilan dapat berhenti sementara status permainan tidak tersimpan secara eksplisit untuk pemulihan.

## Perbaikan
- Saat `webglcontextlost`, cegah default browser, simpan apakah ronde sedang aktif atau dijeda, hentikan simulasi, dan tampilkan status pemulihan.
- Lewati render selama konteks hilang.
- Saat `webglcontextrestored`, pulihkan ronde aktif, pertahankan kondisi jeda, biarkan kuis tetap terbuka, dan jangan membuka ulang ronde yang sudah selesai.
- Tambahkan tes regresi untuk deklarasi state, event handler, dan guard render.
- Tidak mengubah aturan game, skor, kontrol, Hub, backend, atau Supabase.

## Pengujian
- CI PR [#1340](https://github.com/heins14/grisan-universe/actions/runs/52421469350) SUCCESS: Content Pack, game core/room protocol/regression, validator, TypeScript, dan Production build.
- Main CI [#1341](https://github.com/heins14/grisan-universe/actions/runs/52421614037) SUCCESS: seluruh suite, validator, TypeScript, dan Production build lulus.
- Code Archive #1904: artifact `18103250881`, 984.743 byte, SHA-256 `0483bd24058d200f78d2d27caec1a6073fc18569edca152e9c34afab4c9919b0`.
- Vercel tidak menunjukkan deployment untuk merge commit ini.
- Uji browser/WebGL nyata dan perangkat HP belum dilakukan.
