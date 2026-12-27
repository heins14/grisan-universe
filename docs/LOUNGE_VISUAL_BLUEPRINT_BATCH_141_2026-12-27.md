# Batch #141 — Blueprint Visual Lounge Grisan Universe
Tanggal: 27 Desember 2026
Status: **DESAIN / SPESIFIKASI IMPLEMENTASI — belum mengubah runtime**

Dokumen ini adalah sumber kebenaran visual dan teknis untuk pembaruan Lounge. Implementasi tidak boleh dimulai dengan menempelkan panel generik ke latar 3D. Scene, panel, data, dan interaksi harus dibangun sebagai satu sistem dengan kontrak yang terdokumentasi.

## 0. Sasaran dan batasan

Lounge harus terbaca sebagai clubhouse 3D sosial untuk bermain dan belajar: hangat, ceria, eksploratif, mudah digunakan anak SD, dan tetap cepat. Bukan dashboard administrasi, bukan landing page dengan wallpaper, bukan sekumpulan kartu yang ditempel di atas canvas.

Prinsip:
- 3D adalah lingkungan nyata yang memiliki lantai, dinding, bukaan, furnitur, prop, pencahayaan, skala, perspektif, dan titik fokus.
- UI adalah antarmuka fungsional yang ditempatkan pada layer HUD atau sebagai objek dunia yang memang masuk akal (papan game, display room, trophy wall). UI tidak boleh menghalangi keterbacaan scene.
- Semua tombol mengaktifkan aksi nyata. Status tidak boleh dekoratif.
- Pertahankan katalog, solo, multiplayer, host/member, ready, chat/broadcast, Hall of Fame, lifecycle room dan integrasi yang sudah ada.
- Tidak mengubah aturan readiness: status siap tetap indikator tersimpan, bukan prasyarat start jika kontrak backend saat ini menyatakan opsional.
- Tidak mengubah room Misi Pulau menjadi shared-world. Semantik permainan yang ada tetap dipertahankan.
- Tidak ada polling rapat untuk kosmetik. Gunakan snapshot + Realtime invalidation yang sudah dirancang.
- Jangan deploy Preview. Production hanya setelah tes lengkap dan batch layak rilis.

## 1. Art direction / visual grammar

### 1.1 Identitas
Nama konsep: **Grisan Social Play Lounge — Sunny Garden Clubhouse**.

Mood: clubhouse modern yang terbuka ke taman tropis dataran tinggi; suasana pagi cerah, ramah, penuh warna tetapi tidak neon berlebihan. Referensi bentuk: lingkungan modular bergaya game sosial Roblox (proporsi playful, siluet mudah dikenali, detail rendah-menengah), bukan menyalin map atau aset berlisensi pihak lain.

### 1.2 Palet dan material
Gunakan token terpusat, jangan menyebar nilai warna acak di tiap komponen:
- Sky / background jauh: biru langit lembut #8CCFE8.
- Main wall: ivory hangat #F4F0E5.
- Structural trim: biru navy #24465B.
- Primary accent: turquoise #28B8B0.
- Secondary accent: leaf green #69B96B.
- Highlight / reward: kuning madu #F6C85F.
- UI surface: putih hangat #FFFDF7 pada opacity 94–98%.
- Ink: #183244; muted ink: #557080.
- Error: merah bata kontras #C94F4F; warning: amber #B97821.
Material:
- Lantai utama: kayu komposit / panel matte warna sand dengan pola papan besar; roughness tinggi, tidak glossy.
- Dinding: plaster halus ivory dengan panel trim biru tua pada sudut/tepi.
- Struktur: kayu terang dan metal powder-coated turquoise.
- Kaca: sedikit tint biru, transparansi dibatasi agar tidak menambah biaya render.
- Furnitur: bentuk rounded, warna solid dengan bevel/siluet terbaca.
- Tanaman: daun low-poly bertingkat, pot besar; jangan gunakan ribuan daun kecil.
- Papan digital: emissive ringan, bukan bloom/post-processing berat.
Tidak memakai teks penting yang dibakar ke texture. Semua teks UI tetap HTML/React agar terbaca, responsif dan dapat diakses.

### 1.3 Bahasa bentuk
- Radius sudut objek besar: 0.12–0.25 unit sesuai skala.
- Siluet utama: lengkung lembut, balok modular, atap sederhana, jendela lebar.
- Hindari bentuk primitif polos tanpa trim, bevel, variasi material atau detail konteks.
- Setiap prop punya fungsi visual: sofa untuk area sosial, portal untuk zona game, podium untuk Hall of Fame, display untuk room.
- Jangan memenuhi ruang dengan dekorasi acak. Sisakan jalur pandang dan ruang gerak avatar.

## 2. Peta ruang 3D dan skala

### 2.1 Koordinat dunia
Gunakan satu unit dunia sebagai satu meter visual (bukan ukuran fisik presisi).
- Ruang utama: lebar 30, kedalaman 22, tinggi plafon 8 unit.
- Origin (0,0,0): pusat lantai utama.
- Sumbu X: kiri/kanan pemain ketika menghadap dinding belakang.
- Sumbu Z: kedalaman; pintu masuk berada di Z positif, dinding belakang di Z negatif.
- Lantai: Y=0.
- Kamera awal: (0, 8.5, 18), target (0, 2.2, -1.5), FOV sekitar 42° desktop.
- Kamera harus melihat seluruh zona inti tanpa membuat objek samping terpotong pada viewport 1440×900.
- Desktop scene menggunakan framing 16:9; UI overlay memiliki safe margins 24 px (desktop) dan 12 px (mobile).

### 2.2 Denah top-down (acuan posisi)
- Tengah (X -6..+6, Z -5..+5): plaza berkumpul, lantai motif kompas/lingkaran lembut, ruang kosong untuk avatar.
- Belakang tengah (X -5..+5, Z -10): panggung informasi / portal besar, bukan billboard teks raksasa.
- Kiri (X -13..-7, Z -5..+5): sayap Jelajah Game, tiga portal/gerbang tematik yang dapat dipilih.
- Kanan (X +7..+13, Z -5..+5): sayap Room Lounge, display ruang dengan layar informasi.
- Belakang kiri (X -12..-7, Z -9): trophy wall / Hall of Fame.
- Belakang kanan (X +7..+12, Z -9): area komunitas / chat kiosk.
- Depan (X -5..+5, Z +7..+10): pintu masuk, welcome arch, spawn point.
- Jalur utama minimal 3 unit lebar dari spawn ke plaza, lalu cabang minimal 2.2 unit ke setiap sayap.
- Sofa/planter tidak boleh memotong jalur navigasi.

### 2.3 Dinding, jendela, plafon dan lingkungan luar
- Dinding samping setinggi 6.5 unit, dengan panel bawah 1.2 unit dan jendela lebar di atasnya.
- Jendela modul 3.2×2.4 unit, frame navy/wood, jarak antarmodul 0.8 unit.
- Dinding belakang memiliki bukaan besar ke taman luar; terlihat pepohonan, bukit lembut dan langit, sehingga ruang tidak terasa seperti kotak tertutup.
- Plafon sebagian terbuka/clerestory: balok kayu melintang, lampu gantung sederhana, dan skylight. Jangan menutup seluruh viewport dengan plafon.
- Taman luar: 3 lapis kedalaman (rumput depan, pepohonan menengah, bukit/latar); gunakan variasi skala dan warna agar tidak seperti backdrop datar.
- Dekorasi luar tidak boleh menjadi objek collision yang mengganggu; jika avatar tidak bergerak di scene Lounge, dekorasi tetap memberi depth tanpa membuat simulasi avatar palsu.

## 3. Panel dan zona — spesifikasi rinci

### 3.1 HUD atas: identitas dan navigasi
**Peran:** kontrol global, bukan menu besar.
**Posisi:** overlay top 14 px desktop, kiri/kanan 20 px; tinggi 58 px; max width mengikuti viewport.
**Struktur kiri:** logo mark Grisan (ikon geometris original) + label GRISAN UNIVERSE + breadcrumb kecil “LOUNGE”.
**Struktur kanan:** status koneksi (dot + label “Terhubung”), tombol chat dengan badge unread, avatar mini, nama pendek, menu profil/keluar.
**Visual:** surface ivory 96% opacity, border 1px rgba navy .10, radius 18px, shadow lembut 0 8px 24px rgba(20,50,70,.12). Hindari glass blur berat.
**Interaksi:** logo kembali ke hub; chat membuka panel; avatar membuka menu; status koneksi membuka penjelasan bila disconnected/reconnecting.
**State:** koneksi berasal dari status Realtime channel, bukan hardcoded. Badge chat hanya jika unread >0. Loading/error punya label yang jelas.
**Responsive:** <768px tinggi 52px; brand dipendekkan ke ikon; nama pemain disembunyikan jika sempit; tombol tetap minimal 44×44 px.

### 3.2 Area plaza tengah: focal stage dan social space
**Peran:** memberi rasa berada di dalam dunia, menyediakan titik orientasi.
**Dimensi zona:** 12×10 unit di pusat.
**Lantai:** motif radial/kompas lembut diameter 5 unit, warna turquoise sangat pudar + garis inlay ivory; tidak ada grid teknis.
**Furnitur:** dua kelompok sofa modular rendah pada sisi kiri/kanan plaza, masing-masing 2 sofa + meja bundar; sisakan lingkar tengah radius 3.5 unit.
**Panggung belakang:** platform 8×1.2×2.4 unit, dua tingkat rendah, trim kayu dan turquoise. Layar display 5×2.2 unit dengan bevel tebal dan stand/struktur, menampilkan pesan rotasi seperti “Selamat datang”, “Room aktif”, atau agenda. Konten layar di HTML overlay yang diproyeksikan/ditambatkan, bukan tekstur teks yang sulit diperbarui.
**Avatar:** jangan membuat avatar dummy palsu bila sistem belum menyediakan avatar presence Lounge. Gunakan hanya avatar lokal yang benar-benar dimiliki user atau dekorasi statis non-identitas. Avatar multiplayer harus berasal dari data presence yang valid.
**Animasi:** lampu display bernapas sangat halus; elemen dekoratif berayun kecil; kamera tetap stabil. Hindari idle movement pada setiap prop.
**Interaksi:** display stage dapat membuka ringkasan kegiatan; area sofa hanya dekorasi kecuali seat action memang diimplementasikan.

### 3.3 Panel Jelajah Game (sayap kiri)
**Peran:** memilih game; ini pintu masuk aktivitas, bukan katalog administrasi.
**Penempatan 3D:** tiga portal/gerbang fisik di dinding kiri, tersusun diagonal dangkal menghadap kamera. Portal punya arch berlapis, frame tebal, lantai pendek, lampu aksen sesuai tema. Portal bukan tombol 2D yang ditempel di dinding.
**Panel UI:** panel informasi mengikuti zona kiri pada viewport, lebar 300–340 px, top 100 px, bottom 100 px. Panel tidak menutupi plaza. Saat tidak aktif, tampil ringkasan “Jelajah Game” + jumlah game; saat aktif, detail game terpilih.
**Isi pilihan game:** item vertikal 76–88 px, bukan kartu raksasa. Thumbnail 56×56, judul 14–16px, deskripsi satu baris 12px, indikator dukungan Solo/Room.
**Detail terpilih:** nama game, deskripsi maksimal dua baris, tombol utama sesuai katalog: “MAIN SOLO” dan/atau “MAIN BERSAMA”. Tombol nonaktif harus menyebut alasan, bukan menghilang.
**State:** data dari shared game catalog; jangan menduplikasi katalog dalam file Lounge. Availability dan mode berasal dari metadata katalog. Game yang disabled tetap mengikuti aturan yang ada.
**Interaksi:** pilih item mengubah portal yang disorot (emissive ring dan animasi scale ringan), membuka detail UI. Klik MAIN SOLO membuka flow Solo existing. Klik MAIN BERSAMA membuka flow create/join room existing dan mempertahankan selected game.
**Aksesibilitas:** keyboard focus, aria label, tap target minimal 44 px. Tidak boleh hanya mengandalkan warna untuk selected/disabled.
**Responsive:** desktop panel 320px; tablet panel drawer; mobile panel bottom sheet setinggi max 58vh, scene terlihat minimal 35% tinggi viewport.

### 3.4 Panel Room Lounge (sayap kanan)
**Peran:** menemukan dan mengelola room dengan cepat.
**Penempatan 3D:** display berbentuk “Room Board” pada sayap kanan, frame kayu/navy, layar lebar yang menghadap plaza. UI HTML menempel pada anchor board, namun tetap responsif sebagai overlay DOM.
**Desktop:** panel 340–380px, top 100px, right 20px, max-height calc(100vh - 180px). Room list scroll internal; panel header dan create-room action tetap sticky.
**Header:** “ROOM LOUNGE”, subtitle “Temukan teman bermain”, tombol Buat Room.
**Room row:** tinggi 84–96px; icon/thumbnail game 44×44; nama room dan game; host (avatar kecil + nama); jumlah pemain x/y; status pill; CTA “Gabung”. Satu row tidak lebih dari 2 baris teks utama.
**Urutan:** room yang dapat dimasuki dan menunggu ditampilkan lebih dahulu; room sedang bermain/selesai diberi status jelas dan tidak menawarkan join jika tidak valid. Jangan mengarang sorting berdasarkan waktu jika field tidak tersedia.
**Kapasitas:** tampilkan maksimal 15 room dari sumber list. Jika lebih banyak tersedia, pagination/load-more atau internal scrolling harus mengikuti API; jangan membuat 15 placeholder. Empty state berisi ilustrasi pintu/sofa dan CTA buat room.
**Realtime:** perubahan room list memakai invalidation event dan satu refresh coalesced; jangan query berulang tiap detik. Saat masuk SUBSCRIBED atau reconnect, ambil snapshot authoritative. Hapus room dari list jika status/membership tidak lagi sesuai.
**Create room:** modal/dialog ringan berisi pilihan game yang tersedia dan nama room jika schema mendukung. Jangan menambah field backend baru tanpa kebutuhan. Setelah sukses, snapshot room harus menampilkan host sebagai anggota.
**Join:** cegah double-submit; tampilkan loading di row; setelah join, update room state dari respons authoritative; jika penuh/berubah, tampilkan error yang dapat dipahami dan refresh snapshot.
**Responsive:** mobile sebagai bottom sheet full-width dengan tinggi max 68vh; header + create action sticky; list internal scroll; tombol tutup dan kembali selalu terlihat.

### 3.5 Hall of Fame / Trophy Wall (belakang kiri)
**Peran:** apresiasi pencapaian, bukan dekorasi ranking palsu.
**Lingkungan 3D:** dinding selebar 5.5 unit, tinggi 3.4 unit; frame kayu, panel navy matte, aksen garis emas. Podium tiga tingkat (tinggi 0.35/0.55/0.75 unit) di bawah display. Piala geometris original, tidak terlalu ramai.
**UI:** top 100px; left 20px; lebar 280–320px saat desktop. Default menunjukkan musim aktif dan top 3 ringkas; tombol “Lihat semua” membuka detail.
**Data:** gunakan sumber Hall of Fame/leaderboard existing; season reset/config tetap dari sistem saat ini. Jangan menampilkan sekolah bila kolom tersebut memang disembunyikan untuk tahap berikutnya. Jangan mengarang score/juara.
**Row ranking:** posisi, avatar, nama, poin; top 3 dapat memakai podium visual; sisanya daftar ringkas di modal/drawer.
**State:** loading skeleton, empty season, error, stale data harus punya state eksplisit.
**Responsive:** pada tablet/mobile akses dari tombol trophy di top nav; panel jadi drawer/bottom sheet, bukan panel selalu menutupi scene.

### 3.6 Chat dan broadcast (sayap kanan belakang / overlay)
**Peran:** komunikasi ringan yang tidak mengambil alih gameplay.
**Objek dunia:** kiosk komunikasi kecil di dekat Room Board, berupa meja konsol, lampu status dan panel kaca. Bukan layar chat kedua yang menduplikasi data.
**Launcher:** ikon chat di top nav, badge unread.
**Panel desktop:** 320–360px lebar, tinggi 420–520px, anchor kanan bawah dengan margin 20px; boleh mengambang di depan UI room board saat dibuka, tetapi tidak menutupi tombol join/create room yang sedang aktif.
**Header:** “Obrolan Lounge”, status koneksi, close. Tab Chat dan Broadcast hanya jika broadcast memang memiliki jalur/otorisasi existing.
**Bubble:** bubble user sendiri di kanan, pesan anggota lain di kiri, nama pengirim hanya saat pergantian pengirim, timestamp kecil jika tersedia.
**Input:** satu baris dengan batas karakter existing; tombol kirim disabled ketika kosong/sending/offline. Tidak mengizinkan link jika aturan existing melarangnya.
**Ephemeral:** UI harus menjelaskan chat bersifat sementara jika memang tidak tersimpan di DB; jangan menjanjikan riwayat permanen.
**Responsive:** mobile full-width bottom sheet, input tetap di atas keyboard, safe-area inset dipatuhi.

### 3.7 Kartu identitas pemain / status
**Posisi:** mini profile di top nav; detail sebagai popover.
**Isi:** avatar yang benar, nama tampilan, role bila ada, status koneksi Realtime. Jangan menyamakan presence connected dengan “sedang bermain”.
**Status room:** host/member/ready ditampilkan di dalam room roster, bukan di kartu profil global.
**Aksi:** profil, pengaturan tampilan/avatar jika route existing, keluar. Jangan membuat menu yang tidak punya fungsi.

### 3.8 Welcome arch dan spawn
**Lokasi:** depan tengah pada Z +8.
**Model:** arch dua tiang bulat dengan trim turquoise, papan kecil “SELAMAT DATANG DI GRISAN”; tulisan tetap UI/mesh text yang terkontrol, tidak jadi screenshot.
**Lantai:** jalur warna sand dengan inlay biru menuju plaza.
**State:** saat initial loading, tampil overlay progress minimal; jangan menampilkan tombol palsu sebelum sistem siap.
**Fallback:** jika WebGL tidak tersedia, gunakan fallback HTML/CSS 2.5D dengan hierarchy, navigasi, room, chat dan leaderboard yang sama. Fallback bukan halaman error kosong.

## 4. Layout responsif yang terukur

### 4.1 Desktop ≥1200px
- Canvas full viewport (100vw × 100vh), scene camera framing sesuai safe zone.
- Top nav 58px.
- Game panel 320px kiri.
- Room panel 360px kanan.
- Hall of Fame ringkas 300px kiri-bawah atau sebagai world display; jangan tumpuk dengan game panel.
- Chat tertutup secara default; saat dibuka menempati kanan bawah dan menyesuaikan posisi room panel.
- Pusat plaza tetap terlihat minimal 40% lebar viewport.

### 4.2 Tablet 768–1199px
- Canvas tetap full viewport.
- Game panel menjadi drawer kiri 300px, default collapsed setelah game dipilih.
- Room panel drawer kanan 320px, default collapsed jika viewport landscape sempit.
- Tombol trophy/chat tetap di top nav.
- Tidak boleh ada tiga panel terbuka bersamaan.

### 4.3 Mobile <768px
- Canvas menjadi background 100dvh dengan kamera lebih dekat dan FOV disesuaikan agar focal stage tetap terlihat.
- Top bar 52px.
- Launcher bawah: Game, Room, Trophy, Chat; empat tombol dengan target 48px.
- Satu bottom sheet boleh aktif pada satu waktu; z-index terpusat dan state overlay saling eksklusif.
- Game sheet max 58dvh; Room sheet max 68dvh; Chat sheet max 72dvh.
- Safe-area top/bottom, virtual keyboard, scroll internal dan focus management wajib.
- Tidak boleh horizontal scroll.

## 5. Sistem kamera, render dan aset

### 5.1 Kamera
- PerspectiveCamera desktop FOV awal 42°; mobile 48–52° sesuai hasil visual.
- Kamera statis pada mode default. Jika ada kontrol rotate, gunakan batas azimuth ±8° dan elevasi ±4°; jangan mengubah orientasi secara otomatis.
- Resize meng-update aspect/projection tanpa mengubah target.
- Hindari clipping portal, room board dan trophy wall.
- Jika scene perlu fokus ke portal saat dipilih, lakukan transisi 250–350ms lalu kembali ke framing utama; jangan membuat panel mengikuti kamera liar.

### 5.2 Render budget
- Reuse geometry/material untuk aset berulang; gunakan InstancedMesh untuk tanaman/ornamen berulang jika cocok.
- Shadow realtime bukan default. Gunakan blob/contact shadow lembut untuk prop/avatar; hanya satu directional shadow ringan jika hasil uji perangkat mendukung.
- Batasi pixel ratio: mulai dari max 1.1 mobile dan 1.25 desktop, kemudian ukur.
- Hindari bloom, SSAO, depth-of-field, volumetric fog dan postprocessing berat.
- Gunakan satu renderer per Lounge; jangan membuat renderer baru saat panel berubah.
- Render loop dihentikan/diturunkan saat tab hidden; gunakan invalidation/low frame rate saat scene idle jika arsitektur memungkinkan.
- Asset loading asynchronous dengan fallback; jangan menahan UI room/game hingga seluruh dekorasi selesai.
- Semua geometries, materials, textures, render targets dan listeners yang dibuat harus dilepas saat unmount; jangan dispose resource bersama yang masih dipakai.
- Pantau renderer.info pada QA untuk mendeteksi pertumbuhan resource setelah buka/tutup panel berulang.

### 5.3 Modular asset kit
Pisahkan aset reusable: WallSegment, WindowModule, FloorTile, PortalFrame, SofaModule, RoundTable, Planter, TreeCluster, Lamp, TrophyPodium, RoomBoard, ChatKiosk, WelcomeArch.
Setiap modul punya pivot konsisten, dimensi dokumentasi, material tokens, dan factory/dispose lifecycle. Hindari satu file monolitik berisi seluruh scene dan seluruh event handler.

## 6. Arsitektur kode: satu desain, satu sumber data

Implementasi harus mengikuti pola berikut (nama file final disesuaikan setelah audit source aktual):
- `LoungePage`: orchestration dan route boundary; tidak memiliki detail geometri.
- `LoungeSceneCanvas`: mount renderer, camera, resize, animation lifecycle.
- `scene/buildLoungeScene`: susun ruang dari modular asset factories.
- `scene/materialTokens`: semua warna/roughness/metalness.
- `scene/assetFactories/*`: geometri modular terisolasi.
- `components/lounge/TopNavigation`
- `components/lounge/GameExplorerPanel`
- `components/lounge/RoomBoardPanel`
- `components/lounge/HallOfFamePanel`
- `components/lounge/ChatPanel`
- `components/lounge/PlayerMenu`
- `hooks/useLoungeRooms`, `hooks/useLoungeChat`, `hooks/useHallOfFame` hanya bila sesuai pola data yang telah ada.
- `lib/lounge/roomAdapter`: adapter typed ke API/Edge Function existing; jangan menduplikasi aturan backend.
- `styles/lounge-tokens.css`: breakpoint, spacing, typography, z-index dan surface tokens.

Jangan mengasumsikan path di atas sudah ada. Sebelum coding, audit struktur repo dan cari komponen/lounge route aktual, lalu integrasikan dengan struktur yang sudah ada. Hindari membuat route kedua atau sistem room paralel.

### 6.1 State contract
Sumber data tetap authoritative dari backend:
- `rooms`: daftar room dari action list.
- `activeRoom`: snapshot action get / join / create.
- `members`: roster dari snapshot.
- `presence`: status koneksi channel, bukan status gameplay.
- `selectedGame`: id dari shared catalog.
- `chatMessages`: ephemeral broadcast stream sesuai batasan existing.
- `hallOfFame`: data dari endpoint/leaderboard existing.
UI tidak boleh mengubah server state secara optimistis tanpa rollback/error handling. Semua action punya loading, success, error, dan idempotency/double-submit guard.
Semua Realtime channel harus memiliki cleanup; subscribe ulang harus mengambil snapshot authoritative sebelum menganggap UI sinkron.

### 6.2 Interaksi yang wajib dipetakan
- Pilih game → selected game state → highlight portal → detail panel.
- Main Solo → flow solo existing, tanpa room.
- Main Bersama → create/join flow existing, room tetap mengikat selected game.
- Buat room → validate → call existing action → get authoritative snapshot.
- Join room → guard double-click → join → snapshot → room state.
- Ready toggle → persist/broadcast, tidak mengubah aturan start.
- Host start → backend authority → semua anggota menerima state.
- Host leave → server host handoff → roster UI refresh.
- Member leave → room list dan roster invalidated.
- Disconnect/reconnect → status connection berubah → re-subscribe → authoritative get/list snapshot.
- Chat open/close/send → ephemeral message channel, batas karakter dan link policy dipertahankan.
- Trophy open → load leaderboard/season; empty/error states eksplisit.
- Leave room → server leave → clear local room state → list refresh.
- Escape/backdrop/close → hanya menutup overlay, tidak tanpa sengaja meninggalkan room.

## 7. Acceptance criteria visual dan fungsional

### Visual
- Ruang terbaca sebagai lingkungan 3D dari screenshot desktop 1440×900 dan mobile 390×844.
- Tidak terlihat sebagai wallpaper datar dengan kartu dashboard.
- Ada depth layer: foreground props, midground plaza, background garden.
- Portal, room board, trophy wall dan welcome arch memiliki geometri dan posisi konsisten.
- Semua panel memiliki hubungan spasial dengan objek di dunia.
- Kontras teks memenuhi keterbacaan; tidak ada teks putih/abu di latar terang.
- Panel tidak menutup pusat plaza secara berlebihan.
- Tidak ada overflow atau kontrol di luar viewport.

### Functional
- Semua fungsi Lounge lama tetap ada dan dapat dicapai.
- Solo tetap bisa digunakan.
- Room create/join/leave/start/reconnect tetap melalui jalur existing.
- Host handoff dan roster update benar.
- Status ready tetap opsional untuk start.
- Chat/broadcast mempertahankan kebijakan existing.
- Hall of Fame memakai data nyata.
- 15 room dapat ditampilkan bila server mengembalikan 15; tidak membuat placeholder.
- Tidak ada listener/channel ganda setelah buka-tutup panel atau reconnect.

### Test gates
1. Unit tests: layout tokens, room row mapping, state reducers, overlay exclusivity, selection contract.
2. Source contract tests: tidak ada duplikasi catalog/API, tidak ada hardcoded room/player/rank.
3. TypeScript check.
4. Lint/format jika tersedia.
5. `npm run test:games` dan test relevan Lounge/room.
6. Production build.
7. Browser E2E desktop + mobile: initial load, pilih game, solo route, create/join, ready, host start, chat, trophy, leave, reconnect.
8. Accessibility: keyboard navigation, focus trap/restore, reduced motion, tap targets.
9. Runtime: console errors, failed requests, overflow, channel cleanup, renderer resource count.
10. Visual screenshot review; headless/SwiftShader bukan bukti performa GPU perangkat fisik.

Tidak boleh menandai acceptance visual selesai hanya karena HTTP 200 atau build lulus. Tes dua akun/perangkat dan GPU fisik dicatat terpisah bila belum tersedia.

## 8. Urutan implementasi yang mencegah tempelan dan regresi

**Tahap A — Source reconnaissance**
Temukan route Lounge, komponen, shared catalog, hooks, room actions, CSS, assets, tests. Catat semua fungsi existing dan buat mapping lama → baru. Tidak mengubah kode dulu.

**Tahap B — Graybox scene**
Bangun geometri skala/posisi final (lantai, dinding, jendela, plaza, sayap kiri/kanan, trophy wall, welcome arch). Uji kamera dan framing pada desktop/mobile sebelum material/dekorasi detail.

**Tahap C — Modular polish**
Terapkan material tokens, trim, furnitur, portal, tanaman, lampu, dan environmental depth. Reuse aset; jangan menggandakan mesh/material tanpa alasan.

**Tahap D — UI anchoring**
Masukkan panel sesuai spesifikasi; gunakan HTML/React untuk teks dan controls, scene anchors untuk posisi; jangan membuat text penting menjadi texture.

**Tahap E — Data wiring**
Hubungkan komponen ke state/API existing. Pertahankan semantik room, Solo, readiness, presence, chat dan leaderboard.

**Tahap F — QA, archive, release**
Jalankan semua test gates, update dokumentasi master/README, buat PR, verifikasi CI, lalu Code Archive setelah commit final. Production deployment hanya jika seluruh gerbang sesuai; tidak ada Preview deployment.

## 9. Referensi teknik dan art direction

Referensi dipakai sebagai prinsip, bukan untuk menyalin aset atau layout:
- Roblox Creator Hub — Assemble modular environments: aset modular yang dapat dipakai ulang dan ditata menjadi lingkungan kohesif. https://create.roblox.com/docs/tutorials/use-case-tutorials/modeling/assemble-modular-environments
- Roblox Creator Hub — Develop polished assets: art direction, moodboard, material system, trim sheets, modular kits dan iterasi visual. https://create.roblox.com/docs/tutorials/curriculums/environmental-art/develop-polished-assets
- Roblox Creator Hub — Battle Royale project setup: lobby sebagai ruang sosial dan graybox sebelum polish art. https://create.roblox.com/docs/education/battle-royale-series/project-setup
- Three.js Manual — Shadows: shadow map dapat menyebabkan render ulang scene per light; gunakan strategi bayangan hemat. https://threejs.org/manual/pages/shadows.html
- Three.js Manual — How to dispose of objects: geometri/material/tekstur perlu lifecycle disposal agar tidak terjadi memory leak. https://threejs.org/manual/pages/how-to-dispose-of-objects.html

## 10. Status batch
- Dokumen ini menetapkan blueprint visual + kontrak implementasi.
- Perubahan runtime Batch #141 terbatas pada UI Lounge dan query list room di Edge Function; tidak ada schema/migration, perubahan data Production, atau deployment.
- Source Lounge aktual sudah dipetakan: `app/lounge/room.tsx`, `app/lounge/leaderboard.tsx`, `app/components/three-world-scene.tsx`, `app/games/catalog.ts`, `lib/games/room-catalog.json`, `supabase/functions/racing-lobby/index.ts`, dan `app/globals.css`.
- Implementasi Batch #141 menambahkan `app/components/lounge-clubhouse-scene.tsx` sebagai scene 3D discovery (plaza, facade/jendela, portal, sofa, trophy wall, Room Board, chat kiosk, welcome arch, taman). Batch #142 menyelaraskan scene aktif `app/components/three-world-scene.tsx` dengan facade, jendela, portal turquoise, trophy wall, Room Board, kiosk, welcome arch, dan sofa.
- Daftar room backend disesuaikan dari 12 menjadi maksimal 15 room yang berasal dari game allowlist; query memfilter game yang didukung sebelum limit.
- Regression test baru memeriksa mount scene, bagian lingkungan, render budget, cleanup, responsive layout, dan kapasitas daftar room. CI PR lulus: 346/346 game/regression tests, Content Pack 4/4, validation, TypeScript, Production build, dan Supabase Functions CI.
- Code Archive Batch #141 dan #142 sudah terverifikasi. Batch #141 artifact `18003583782` (901,563 bytes, SHA-256 `2a61d8356a406f28ce7c246b69517e3e37c44952608914668cf38098c6d2af14`); Batch #142 artifact `18004568164` (904,894 bytes, SHA-256 `7d46eafc6d2b839134c55433a31aeedf1b3b2c3fe7ec616f128f240f7cbac4a7`). Keduanya memiliki retensi sampai Maret 2027.
