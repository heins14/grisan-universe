export type GamePlayMode = "solo" | "cooperative" | "turn-based";
export type GameLaunchMode = "standalone" | "room" | "both";
export type GameResultPolicy = "local-only" | "record-on-finish";

export type UniverseGame = {
  id: string;
  href: string;
  roomHref?: string;
  title: string;
  subtitle: string;
  description: string;
  emoji: string;
  theme: "jungle" | "circus" | "space" | "ocean" | "school";
  tag: string;
  playMode: GamePlayMode;
  launchMode: GameLaunchMode;
  resultPolicy: GameResultPolicy;
  enabled: boolean;
};

// Single discovery catalogue for both Hub Game and Jelajah Universe.
// roomHref is an optional shortcut into the existing Lounge room picker.
// The database registry remains authoritative for server-side result sessions,
// not for duplicating the visible game list.
export const universeGames: UniverseGame[] = [
  {
    id: "dikejar-macan",
    href: "/games/play/dikejar-macan?launch=%2Fgames%2Fdikejar-macan.html",
    roomHref: "/lounge?game=dikejar-macan",
    title: "Dikejar Macan",
    subtitle: "3D Runner & Kuis",
    description: "Lari, hindari rintangan, dan selesaikan tantangan kuis sambil dikejar macan.",
    emoji: "🐯",
    theme: "jungle",
    tag: "PETUALANGAN",
    playMode: "solo",
    launchMode: "both",
    resultPolicy: "record-on-finish",
    enabled: true,
  },
  {
    id: "charlie-sirkus-3d",
    href: "/games/play/charlie-sirkus-3d?launch=%2Fgames%2Fsirkus-3d.html",
    roomHref: "/lounge?game=charlie-sirkus-3d",
    title: "Charlie Sirkus 3D",
    subtitle: "Perkalian Dasar",
    description: "Masuk ke arena sirkus, lewati rintangan, dan latih perkalian dasar.",
    emoji: "🎪",
    theme: "circus",
    tag: "MATEMATIKA",
    playMode: "solo",
    launchMode: "both",
    resultPolicy: "record-on-finish",
    enabled: true,
  },
  {
    id: "grisan-circuit",
    href: "/racing",
    roomHref: "/lounge?game=grisan-circuit",
    title: "Grisan Circuit",
    subtitle: "Balapan Edukatif",
    description: "Balapan, hindari rintangan, kumpulkan koin, dan jawab soal untuk mengisi BOOST.",
    emoji: "🏁",
    theme: "space",
    tag: "BALAPAN",
    playMode: "solo",
    launchMode: "both",
    resultPolicy: "record-on-finish",
    enabled: true,
  },
  {
    id: "misi-pulau",
    href: "/games/misi-pulau?solo=1",
    roomHref: "/lounge?game=misi-pulau",
    title: "Misi Pulau",
    subtitle: "Petualangan & Eksplorasi",
    description: "Jelajahi pulau, pecahkan soal matematika, kumpulkan artefak, dan temukan jalan keluar.",
    emoji: "🏝️",
    theme: "ocean",
    tag: "PETUALANGAN",
    playMode: "cooperative",
    launchMode: "both",
    resultPolicy: "record-on-finish",
    enabled: true,
  },
  {
    id: "aethelgard-edu-rpg",
    href: "/games/play/aethelgard-edu-rpg?launch=%2Fgames%2Faethelgard-edu-rpg.html",
    title: "Aethelgard Edu-RPG",
    subtitle: "MMORPG Edukasi & Petualangan",
    description: "Jelajahi dunia Aethelgard, temui NPC, selesaikan misi desa, dan hadapi monster dengan menjawab kuis.",
    emoji: "⚔️",
    theme: "jungle",
    tag: "RPG EDUKASI",
    playMode: "solo",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "tarik-tambang-3d",
    href: "/games/tarik-tambang-3d.html",
    title: "Tarik Tambang 3D",
    subtitle: "Rebutan Kuis Dua Tim",
    description: "Dua tim berebut menjawab soal matematika untuk menarik tali menuju garis lawan.",
    emoji: "🪢",
    theme: "school",
    tag: "REBUTAN TIM",
    playMode: "cooperative",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "kotak-ilmu-racing-v1",
    href: "/games/kotak-ilmu-racing-3d.html",
    title: "Kotak Ilmu Racing 3D — Versi 1",
    subtitle: "Balapan Kart & Kuis Perkalian",
    description: "Pilih karakter, balapan di sirkuit 3D, kumpulkan koin, dan jawab soal perkalian untuk mendapatkan nitro.",
    emoji: "🏎️",
    theme: "circus",
    tag: "BALAPAN EDUKATIF",
    playMode: "solo",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "kotak-ilmu-racing-v2",
    href: "/games/kotak-ilmu-racing-3d-v2.html",
    title: "Kotak Ilmu Racing 3D — Versi 2",
    subtitle: "Balapan Kart & Kuis Perkalian",
    description: "Pilih karakter, balapan di sirkuit 3D, kumpulkan koin, dan jawab kuis untuk mendapatkan nitro.",
    emoji: "🏎️",
    theme: "circus",
    tag: "BALAPAN EDUKATIF",
    playMode: "solo",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "monopoli-edukasi-3d",
    href: "/games/monopoli-edukasi-3d.html",
    title: "Monopoli Edukasi 3D",
    subtitle: "Petualangan Ilmu Kelas 6",
    description: "Jelajahi papan 3D, kelola properti, dan jawab kuis dalam mode solo vs AI atau bergantian di satu perangkat.",
    emoji: "🎲",
    theme: "school",
    tag: "STRATEGI & MATEMATIKA",
    playMode: "turn-based",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "serpentine-3d",
    href: "/games/serpentine-3d.html",
    title: "Serpentine 3D",
    subtitle: "Ular Matematika",
    description: "Jelajahi taman 3D, makan apel, dan jawab kuis matematika untuk menambah panjang ular.",
    emoji: "🐍",
    theme: "jungle",
    tag: "MATEMATIKA",
    playMode: "solo",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
  {
    id: "tantangan-ingatan",
    href: "/games/tantangan-ingatan.html",
    title: "Tantangan Ingatan",
    subtitle: "Pasangkan Perkalian & Pembagian",
    description: "Buka kartu dan cocokkan operasi matematika dengan hasilnya dalam permainan ingatan yang santai.",
    emoji: "🧠",
    theme: "school",
    tag: "MATEMATIKA",
    playMode: "solo",
    launchMode: "standalone",
    resultPolicy: "local-only",
    enabled: true,
  },
];
