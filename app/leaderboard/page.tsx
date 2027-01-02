"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Scope = "global" | "class";
type Mode = "overall" | "racing";
type Entry = {
  rank: number;
  displayName: string;
  className: string;
  points: number;
  correctCount?: number;
  totalQuestions?: number;
  elapsedSeconds?: number;
};
type Result = {
  season?: { id: string; name: string; startsAt: string };
  scopeLabel: string;
  entries: Entry[];
  myRank: number | null;
  myPoints: number;
  totalPlayers: number;
  message?: string;
};

export default function LeaderboardPage() {
  const supabase = useMemo(() => createClient(), []);
  const [scope, setScope] = useState<Scope>("global");
  const [mode, setMode] = useState<Mode>("overall");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !userData.user) {
        setAuthRequired(true);
        setLoading(false);
        return;
      }
      const { data, error: invokeError } = await supabase.functions.invoke("leaderboard", { body: { scope, mode } });
      if (!active) return;
      if (invokeError || !data) {
        setError(data?.error || invokeError?.message || "Peringkat belum dapat dimuat.");
        setResult(null);
      } else if (data.error) {
        setError(data.error);
        setResult(null);
      } else {
        setResult(data as Result);
      }
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [mode, scope, supabase, reloadKey]);

  return (
    <main className="leaderboard-page">
      <header className="leaderboard-header">
        <Link className="brand" href="/lounge"><span className="brand-mark">✦</span><span>grisan universe<span className="brand-period">.</span></span></Link>
        <Link className="leaderboard-back" href="/lounge">← Kembali ke Lounge</Link>
      </header>
      <section className="leaderboard-wrap">
        <div className="leaderboard-heading">
          <span className="eyebrow">🏆 EXPLORER HALL OF FAME</span>
          <h1>Papan <em>Peringkat</em></h1>
          <p>Setiap permainan memiliki ukuran prestasi yang sesuai dengan tantangannya.</p>
          <p className="leaderboard-season">Musim aktif: <strong>{result?.season?.name ?? (loading ? "Memuat…" : "Belum tersedia")}</strong></p>
        </div>
        <nav className="leaderboard-tabs" aria-label="Kategori permainan">
          <button className={mode === "overall" ? "active" : ""} onClick={() => setMode("overall")}>Total Poin</button>
          <button className={mode === "racing" ? "active" : ""} onClick={() => setMode("racing")}>👹 Dikejar Buto Ijo</button>
        </nav>
        <div className="leaderboard-summary">
          <div><small>{mode === "racing" ? "POIN BALAP TERBAIK" : "TOTAL POIN MUSIM"}</small><strong>{result?.myPoints ?? "—"}</strong></div>
          <div><small>PERINGKATMU</small><strong>{result?.myRank ? "#" + result.myRank : "—"}</strong></div>
          <div><small>{mode === "racing" ? "PEMAIN DENGAN HASIL" : "PESERTA DI DAFTAR"}</small><strong>{result?.totalPlayers ?? "—"}</strong></div>
        </div>
        <nav className="leaderboard-tabs" aria-label="Lingkup peringkat">
          {(["global", "class"] as Scope[]).map((item) => (
            <button key={item} className={scope === item ? "active" : ""} onClick={() => setScope(item)}>
              {item === "global" ? "Global" : "Kelas saya"}
            </button>
          ))}
        </nav>
        <section className="leaderboard-card">
          <div className="leaderboard-card-title"><div><span className="eyebrow">{mode === "racing" ? "RACING SCOREBOARD" : "POINT SCOREBOARD"}</span><h2>{result?.scopeLabel ?? "Peringkat"}</h2></div><span className="leaderboard-trophy">🏆</span></div>
          {loading ? <p className="leaderboard-empty">Memuat papan peringkat…</p>
            : authRequired ? <div className="leaderboard-empty"><p>Masuk menggunakan akun pemain atau admin untuk melihat peringkat.</p><Link className="leaderboard-primary" href="/login">Masuk sekarang →</Link></div>
            : error ? <div className="leaderboard-empty" role="alert">{error}<button onClick={() => setReloadKey((value) => value + 1)}>Coba lagi</button></div>
            : result?.entries.length ? <div className="leaderboard-list">
              {result.entries.map((entry) => (
                <div className={entry.rank <= 3 ? "leaderboard-row top-three" : "leaderboard-row"} key={entry.rank + "-" + entry.displayName}>
                  <span className="leaderboard-rank">{entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : "#" + entry.rank}</span>
                  <span className="leaderboard-player"><strong>{entry.displayName}</strong><small>{entry.className}</small></span>
                  <strong className="leaderboard-points">{entry.points} <small>POIN</small>
                    {mode === "racing" && <small className="leaderboard-racing-meta">{entry.correctCount}/{entry.totalQuestions} benar · {entry.elapsedSeconds?.toFixed(1)} dtk</small>}
                  </strong>
                </div>
              ))}
            </div> : <div className="leaderboard-empty">{result?.message || (mode === "racing" ? "Belum ada balapan yang selesai." : "Belum ada poin yang tercatat. Selesaikan permainan untuk mulai mengisi papan peringkat.")}</div>}
        </section>
        <p className="leaderboard-note">{mode === "racing"
          ? "Dikejar Buto Ijo mengutamakan jumlah jawaban benar, lalu poin BOOST dari kecepatan, kemudian total waktu balapan. Yang dihitung adalah hasil terbaik tiap akun pada musim aktif."
          : "Total Poin Musim dijumlahkan dari ledger hadiah resmi seluruh permainan pada musim aktif. Semua game mendapat poin partisipasi dan penghargaan atas aktivitas edukatif yang tercatat. Untuk 13 game native: +10 XP partisipasi, +10 per jawaban benar/pasangan, +10 objective selesai, +10 rekor waktu pribadi baru, serta bonus konversi skor asli 1 XP per 100 poin game (maksimal 50 XP per sesi). Skor asli tetap disimpan terpisah. Grisan Circuit tetap memakai XP BOOST dan bonus podium room: juara 1 +15, juara 2 +10, juara 3 +5; Misi Pulau tetap memakai rumus hadiah khususnya."} PIN dan informasi login tidak pernah ditampilkan.</p>
      </section>
    </main>
  );
}
