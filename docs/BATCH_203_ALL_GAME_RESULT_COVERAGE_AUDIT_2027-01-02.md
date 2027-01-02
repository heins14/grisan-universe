# Batch #203 — Audit Cakupan Hasil Game, Hall of Fame, dan Multiplayer
Tanggal: 2 Januari 2027

## Tujuan dan batas perubahan
Batch ini melanjutkan integrasi hasil game ke Poin Universe/Hall of Fame dan menyiapkan fondasi multiplayer. File game asli tidak diubah: tidak ada perubahan visual, kontrol, mekanik, level, misi, atau alur bermain. Integrasi dilakukan dari katalog, wrapper, adapter eksternal, API, dan migrasi.

## Perbaikan pada batch ini
- Status katalog Aethelgard Edu-RPG 3D dan Legenda Pecahan 3D diselaraskan menjadi `record-on-finish`, karena keduanya sudah diluncurkan melalui wrapper sesi dan adapter hasil native pada Batch #202.
- Pengujian adapter diperkuat agar kedua entri tetap tercatat sebagai game yang mengirim hasil.
- File sumber asli kedua game tetap dipertahankan byte-for-byte; adapter berjalan di luar file game.

## Peta cakupan hasil saat audit
| Game | Jalur hasil yang terdeteksi | Status integrasi |
|---|---|---|
| Dikejar Macan | `GrisanUniverseResult` + sesi server | Terintegrasi |
| Charlie Sirkus 3D | `GrisanUniverseResult` + sesi server | Terintegrasi |
| Grisan Circuit | Jalur hasil/racing tersendiri | Jalur terpisah; perlu audit kesesuaian event Hall of Fame |
| Misi Pulau | Jalur progres/room tersendiri | Jalur terpisah; perlu audit penyatuan poin dan klasemen |
| Aethelgard Edu-RPG 3D | Adapter native eksternal | Terintegrasi; skor native terpisah |
| Legenda Pecahan 3D | Adapter native eksternal | Terintegrasi; skor native terpisah |
| Aethelgard Edu-RPG 2D | Belum ada sinyal selesai yang terhubung ke wrapper | Belum terintegrasi |
| Tarik Tambang 3D | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Kotak Ilmu Racing 3D V1 | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Kotak Ilmu Racing 3D V2 | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Tarik Tambang 3D V2 | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Monopoli Edukasi 3D | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Ular Pecahan — Fraction.io | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Serpentine 3D | Belum ada adapter hasil eksternal | Belum terintegrasi |
| Tantangan Ingatan | Belum ada adapter hasil eksternal | Belum terintegrasi |

Status "terintegrasi" berarti jalur event dan pencatatan server tersedia di kode; bukan klaim bahwa seluruh alur lintas akun sudah diuji langsung pada perangkat nyata. Game dengan status "jalur terpisah" belum boleh dianggap otomatis masuk ke klasemen global sampai kesesuaian tabel event dan pemetaan pemain dibuktikan.

## Multiplayer
- Shortcut room atau pilihan dua pemain lokal tidak otomatis berarti multiplayer lintas perangkat.
- Dikejar Macan, Charlie Sirkus, dan game native 3D pada batch ini masih memakai sesi hasil individual.
- Misi Pulau dan Grisan Circuit memiliki lifecycle room/racing tersendiri yang perlu dipetakan ke hasil per pemain.
- Game standalone lainnya belum memiliki sinkronisasi state room lintas perangkat yang dapat diverifikasi.
- Jangan mengubah `playMode` atau menampilkan klaim online multiplayer sebelum sinkronisasi state dan atribusi hasil per pemain benar-benar tersedia.

## Pengujian
- Tambahkan assertion bahwa dua game native 3D memakai `record-on-finish` di katalog.
- Pertahankan test byte-for-byte untuk sumber Aethelgard 3D dan Legenda Pecahan 3D.
- Jalankan CI penuh (game regression, Content Pack, TypeScript, production build, Supabase Functions, dan migration checks) sebelum merge.
- Uji kode dapat menguji adapter, validasi event, idempotensi, dan integrasi kontrak; pengujian perangkat nyata tetap menjadi tahap tambahan, bukan alasan menghentikan pekerjaan.

## Pekerjaan lanjutan yang masih terbuka
1. Satukan jalur Grisan Circuit dan Misi Pulau ke skema event Hall of Fame yang sama tanpa mengganti lifecycle gameplay yang sudah berjalan.
2. Tambahkan adapter eksternal per game untuk sembilan game yang belum terintegrasi. Setiap adapter harus mendeteksi kondisi selesai yang benar, mengirim skor native secara terpisah, dan aman terhadap replay/duplikasi.
3. Daftarkan sesi server dan aturan poin per game hanya setelah sinyal selesai serta format skor terverifikasi; jangan memberi poin dari timer atau event yang bukan tanda selesai.
4. Siapkan sinkronisasi multiplayer lintas perangkat sebagai lapisan room adapter; pertahankan solo dan mode lokal yang sudah ada.

## Prinsip rilis
Tidak mengubah file HTML sumber game. Poin Universe adalah reward penyelesaian yang ditentukan server; skor asli game disimpan terpisah. Hasil disimpan sekali di akhir permainan melalui antrean non-blocking yang sudah tersedia.


## Verifikasi lanjutan setelah audit awal
- `supabase/functions/leaderboard/index.ts` uses `player_point_events` for mode `overall`; the dedicated `racing` and `mission` modes remain specialized best-run views.
- `complete_racing_attempt` inserts the Circuit completion reward into `player_point_events`.
- `record_misi_pulau_result` inserts the Misi Pulau completion reward into `player_point_events`.
- Therefore these two games are already included in the overall Universe points Hall of Fame; no gameplay rewrite or replacement of their existing result lifecycle is needed.
