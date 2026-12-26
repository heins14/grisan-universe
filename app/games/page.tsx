"use client";

import Link from "next/link";
import { universeGames } from "./catalog";

export default function GamesHubPage() {
  const games = universeGames.filter((game) => game.enabled);

  return (
    <main className="games-hub-page">
      <header className="games-hub-header">
        <Link href="/lounge" className="games-hub-back">← KEMBALI KE LOUNGE</Link>
        <span className="games-hub-brand">✦ GRISAN UNIVERSE</span>
      </header>
      <section className="games-hub-content">
        <div className="games-hub-intro">
          <span>🎮 PLAY ZONE</span><h1>Hub Game</h1>
          <p>Semua pilihan permainan Universe ada di sini. Pilih untuk bermain sendiri atau bersama teman jika tersedia.</p>
        </div>

        {games.length > 0 ? (
          <div className="games-hub-grid">
            {games.map((game) => (
              <article className={`games-hub-card games-hub-${game.theme === "circus" ? "circus" : "jungle"}`} key={game.id}>
                <div className="games-hub-art" aria-hidden="true"><span>{game.emoji}</span></div>
                <div className="games-hub-card-body">
                  <span className="games-hub-tag">{game.tag}</span>
                  <h2>{game.title}</h2>
                  <strong>{game.subtitle}</strong>
                  <p>{game.description}</p>
                  <Link className="games-hub-play" href={game.href}>MAIN <span>→</span></Link>
                  {game.roomHref ? (
                    <Link className="games-hub-play games-hub-play-room" href={game.roomHref}>MAIN BERSAMA <span>→</span></Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="games-hub-note">Belum ada permainan yang tersedia.</p>}
        <p className="games-hub-note">
          Pilihan game dan tautan peluncuran memakai katalog yang sama dengan Jelajah Universe di Lounge.
          Hasil akhir yang mendukung pencatatan dikirim sekali setelah permainan selesai.
        </p>
      </section>
    </main>
  );
}
