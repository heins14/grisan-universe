# Batch #143 — Detail Katalog Game Lounge (28 Desember 2026)

## Sasaran
Membuat setiap item katalog Lounge terbaca sebagai mini-preview game yang punya identitas visual dan informasi cukup untuk memilih, tanpa menambah beban download gambar atau mengubah alur launch.

## Sumber data
- `app/games/catalog.ts` tetap menjadi satu sumber informasi katalog: judul, subtitle, deskripsi, emoji, tema, tag, playMode, launchMode, resultPolicy, href, dan roomHref.
- Tidak menambah duplikasi daftar game atau tabel database.
- Katalog room tetap memakai `lib/games/room-catalog.json` sebagai allowlist room. Detail visual/deskripsi room card ditarik dari katalog Universe dengan fallback aman.

## Detail setiap item game
1. **Dikejar Macan** — tema jungle: lapisan kanopi/hutan, aksen hijau daun, siluet runner/tiger emoji; teks menegaskan lari, menghindari rintangan, dan tantangan kuis.
2. **Charlie Sirkus 3D** — tema circus: tenda bergaris merah-kuning dan warna arena sirkus; deskripsi menonjolkan arena dan perkalian dasar.
3. **Grisan Circuit** — tema space/circuit: jalur lintasan miring, garis jalan, palet indigo; copy menyebut balapan, rintangan, koin, dan BOOST.
4. **Misi Pulau** — tema ocean: lapisan laut, pulau/pasir, langit cerah; copy menyebut eksplorasi, artefak, matematika, dan pintu keluar.
5. **Tarik Tambang 3D** — tema school/playground: rumput lapangan, langit, dan tali horizontal; copy menyebut dua tim dan rebutan soal.
6. **Serpentine 3D** — tema garden: taman hijau, lingkar jalur, apel/ular melalui ikon; copy menyebut apel dan kuis matematika.
7. **Tantangan Ingatan** — tema memory: papan/kartu berpetak dengan warna ungu dan krem; copy menyebut pasangan operasi dan hasil.

## Spesifikasi item katalog
- Art panel kiri menggunakan CSS gradients, pseudo-elements, shape sederhana, dan emoji yang sudah ada.
- Tidak memakai gambar remote, texture baru, video, font baru, atau asset per game.
- Panel informasi kanan: kategori, judul, subtitle, deskripsi dua baris, mode permainan, kebijakan hasil, dan tombol aksi.
- Tombol solo/utama menuju href katalog; tombol MAIN BERSAMA hanya muncul jika roomHref tersedia.
- Label mode berasal dari playMode; status hasil berasal dari resultPolicy, bukan teks statis yang menebak alur. Status `record-on-finish` ditulis HASIL TERCATAT dan `local-only` ditulis HASIL LOKAL.
- Pagination empat game per halaman tetap dipertahankan.

## Detail item room
- Tiap room card menampilkan emblem tema, judul, subtitle, deskripsi singkat, kode, avatar roster, kapasitas, host, dan tombol gabung.
- Identitas game diambil dari katalog Universe; judul/emoji/allowlist tetap fallback ke room catalog agar room dari server tidak gagal render saat item tidak ditemukan.

## Detail visual dan responsif
- Desktop: grid dua kolom; mini-art 112–148px; kartu ivory radius 20px.
- Tablet: satu kolom; art 112–160px; kartu dipadatkan.
- Mobile: satu kolom; art 104px; tombol tetap dua aksi berdampingan jika room tersedia.
- Kontras teks navy/teal di atas ivory; badge metadata memakai hijau lembut.
- Reduced-motion: tidak ada gerakan art yang wajib untuk memahami fungsi.

## Anggaran performa
- Tidak ada network request gambar tambahan per card; semua art memakai CSS lokal dan emoji.
- Tidak menambah Three.js scene, geometry, material, canvas, WebGL context, atau event listener.
- Blur pada panel utama discovery diturunkan dari 12px menjadi 5px.
- Tidak menambah library, font, API, polling, Supabase write, Edge Function, migration, atau schema.
- Katalog tetap hanya empat item per halaman; seluruh metadata berasal dari array katalog yang sudah dimuat.

## Alur yang dipertahankan
- Auth/profile, solo launch, room create/join, host/member, status ready, roster, presence, chat, Hall of Fame, leave/reconnect.
- Tidak mengubah aturan multiplayer; Hub Games masih sesi individual setelah launch signal, bukan shared gameplay state.

## QA dan rilis
- Regression tests mencakup pemetaan seluruh tujuh game, detail mode/result policy, art CSS tiap game, room card metadata, dan tidak adanya image URL di blok art Batch #143.
- Mini Universe CI #52184996259 SUCCESS pada code commit `c5b2d48502d0bb1bb28ba4301906e3a2b12ad52a`: game/regression tests 352/352, Content Pack tests 4/4, Content Pack validation, TypeScript check, dan Production build lulus.
- Browser screenshot desktop/mobile, GPU fisik, E2E dua akun, dan beban 15 pemain tetap perlu dibedakan dari tes kode; tidak diklaim selesai sebelum benar-benar dilakukan.
- CI: [Mini Universe CI #52184996259](https://github.com/heins14/grisan-universe/actions/runs/52184996259). PR #143 menunggu merge. Tidak deploy Preview. Setelah merge, deploy Production dan buat Code Archive baru.

## File perubahan
- `app/lounge/room.tsx`
- `app/globals.css`
- `scripts/lounge-visual-blueprint.test.mjs`
- `README.md`
