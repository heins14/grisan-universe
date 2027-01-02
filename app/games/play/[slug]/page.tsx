"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type GameResult = {
  type: "grisan-universe:game-complete";
  slug: string;
  sessionId: string;
  answers: number[];
  score?: number;
  metrics?: {
    correctCount: number;
    totalQuestions: number;
    objectiveCompleted: boolean;
    elapsedMs: number;
  };
};

type SavedResult = {
  pointsAwarded: number;
  duplicate: boolean;
  correctCount: number;
  totalQuestions: number;
  nativeScore: number;
  objectiveBonus?: number;
  timeBonus?: number;
  scoreBonus?: number;
  elapsedMs?: number;
};

type RoomPlayerProgress = {
  senderId: string;
  score: number;
  coins: number;
  progress: number;
  lives: number | null;
  status: "ready" | "playing" | "paused" | "finished";
  updatedAt: number;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const launchBySlug: Record<string, string> = {
  "dikejar-macan": "/games/dikejar-macan.html",
  "charlie-sirkus-3d": "/games/sirkus-3d.html",
  "aethelgard-edu-rpg": "/games/aethelgard-edu-rpg.html",
  "aethelgard-edu-rpg-3d": "/games/aethelgard-edu-rpg-3d.html",
  "legenda-pecahan-3d": "/games/legenda-pecahan-3d.html",
  "tarik-tambang-3d": "/games/tarik-tambang-3d.html",
  "kotak-ilmu-racing-v1": "/games/kotak-ilmu-racing-3d.html",
  "kotak-ilmu-racing-v2": "/games/kotak-ilmu-racing-3d-v2.html",
  "tarik-tambang-3d-v2": "/games/tarik-tambang-3d-v2.html",
  "monopoli-edukasi-3d": "/games/monopoli-edukasi-3d.html",
  "ular-pecahan-fraction-io": "/games/ular-pecahan-fraction-io.html",
  "serpentine-3d": "/games/serpentine-3d.html",
  "tantangan-ingatan": "/games/tantangan-ingatan.html",
};

export default function UniverseGamePlayerPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug ?? "");
  const [launch, setLaunch] = useState("");
  const [roomReturnUrl, setRoomReturnUrl] = useState("/games");
  const [roomContext, setRoomContext] = useState<{ roomId: string; matchId: string } | null>(null);
  const safeLaunch = launchBySlug[slug] === launch ? launch : "";
  const isAethelgard = slug === "aethelgard-edu-rpg";
  const isNative3DGame = slug === "aethelgard-edu-rpg-3d" || slug === "legenda-pecahan-3d";
  const isAdapterGame = isNative3DGame || [
    "dikejar-macan",
    "charlie-sirkus-3d",
    "aethelgard-edu-rpg",
    "tarik-tambang-3d",
    "kotak-ilmu-racing-v1",
    "kotak-ilmu-racing-v2",
    "tarik-tambang-3d-v2",
    "monopoli-edukasi-3d",
    "ular-pecahan-fraction-io",
    "serpentine-3d",
    "tantangan-ingatan",
  ].includes(slug);
  const [aethelgardQuestionBank, setAethelgardQuestionBank] = useState<Record<string, { q: string; a: string; o: string[] }[]>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setLaunch(params.get("launch") || launchBySlug[slug] || "");
    const roomId = params.get("roomId") ?? "";
    const matchId = params.get("matchId") ?? "";
    if (uuidPattern.test(roomId)) setRoomReturnUrl("/lounge");
    if (uuidPattern.test(roomId) && uuidPattern.test(matchId)) setRoomContext({ roomId, matchId });
    else setRoomContext(null);
  }, [slug]);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const handledSessionsRef = useRef<Set<string>>(new Set());
  const queuedSessionsRef = useRef<Set<string>>(new Set());
  const saveQueueRef = useRef<GameResult[]>([]);
  const processingSaveQueueRef = useRef(false);
  const activeSessionIdRef = useRef("");
  const roundRequestsRef = useRef<Set<string>>(new Set());
  const [sessionId, setSessionId] = useState("");
  const [starting, setStarting] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<GameResult | null>(null);
  const [saved, setSaved] = useState<SavedResult | null>(null);
  const [notice, setNotice] = useState("");
  const [roomPlayerProgress, setRoomPlayerProgress] = useState<RoomPlayerProgress[]>([]);

  useEffect(() => {
    setRoomPlayerProgress([]);
  }, [roomContext?.roomId, roomContext?.matchId, slug]);

  useEffect(() => {
    const cleanup = window.setInterval(() => {
      const cutoff = Date.now() - 12000;
      setRoomPlayerProgress((current) => current.filter((player) => player.updatedAt >= cutoff));
    }, 5000);
    return () => window.clearInterval(cleanup);
  }, []);

  useEffect(() => {
    if (!roomContext || !sessionId) return;
    let alive = true;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    const supabase = createClient();
    const onRoomMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== iframeRef.current?.contentWindow) return;
      const value = event.data as { type?: string; roomId?: string; matchId?: string; slug?: string; eventId?: string; eventType?: string; seq?: number; data?: unknown } | null;
      if (!value || value.type !== "grisan-universe:room-send" || value.roomId !== roomContext.roomId ||
          value.matchId !== roomContext.matchId || value.slug !== slug || typeof value.eventId !== "string" ||
          typeof value.eventType !== "string" || !Number.isSafeInteger(value.seq) ||
          !value.data || typeof value.data !== "object" || Array.isArray(value.data)) return;
      void supabase.functions.invoke("racing-lobby", {
        body: { action: "broadcast_game_event", roomId: roomContext.roomId, matchId: roomContext.matchId,
          eventId: value.eventId, eventType: value.eventType, seq: value.seq, data: value.data },
      }).then(({ data, error }) => {
        if (!alive || (!error && data?.sent)) return;
        iframeRef.current?.contentWindow?.postMessage({
          type: "grisan-universe:room-send-error", eventId: value.eventId,
          message: data?.error || error?.message || "Pembaruan room belum terkirim.",
        }, window.location.origin);
      });
    };
    const connect = async () => {
      const { data } = await supabase.auth.getSession();
      if (!alive || !data.session) return;
      await supabase.realtime.setAuth(data.session.access_token);
      channel = supabase.channel("racing-room:" + roomContext.roomId, {
        config: { private: true, broadcast: { self: false } },
      });
      channel.on("broadcast", { event: "room_game_event" }, ({ payload }) => {
        if (!alive || !payload || payload.roomId !== roomContext.roomId ||
            payload.matchId !== roomContext.matchId || payload.gameSlug !== slug ||
            typeof payload.senderId !== "string" || typeof payload.eventId !== "string" ||
            typeof payload.eventType !== "string" || !Number.isSafeInteger(payload.seq) ||
            !payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) return;
        if (payload.eventType === "player_action" && payload.data.kind === "runner-progress" &&
            uuidPattern.test(payload.senderId) &&
            Number.isSafeInteger(payload.data.score) && Number(payload.data.score) >= 0 &&
            Number.isSafeInteger(payload.data.coins) && Number(payload.data.coins) >= 0 &&
            Number.isSafeInteger(payload.data.progress) && Number(payload.data.progress) >= 0 && Number(payload.data.progress) <= (["serpentine-3d", "ular-pecahan-fraction-io"].includes(slug) ? 500 : slug === "tantangan-ingatan" ? 6 : 5) &&
            (payload.data.lives === null || (Number.isSafeInteger(payload.data.lives) && Number(payload.data.lives) >= 0 && Number(payload.data.lives) <= 3)) &&
            ["ready", "playing", "paused", "finished"].includes(String(payload.data.status))) {
          const progress: RoomPlayerProgress = {
            senderId: payload.senderId,
            score: Number(payload.data.score),
            coins: Number(payload.data.coins),
            progress: Number(payload.data.progress),
            lives: payload.data.lives === null ? null : Number(payload.data.lives),
            status: payload.data.status as RoomPlayerProgress["status"],
            updatedAt: Date.now(),
          };
          setRoomPlayerProgress((current) => [
            ...current.filter((player) => player.senderId !== progress.senderId),
            progress,
          ].sort((a, b) => a.senderId.localeCompare(b.senderId)).slice(0, 14));
        }
        iframeRef.current?.contentWindow?.postMessage({
          type: "grisan-universe:room-event", ...payload,
        }, window.location.origin);
      });
      window.addEventListener("message", onRoomMessage);
      channel.subscribe();
    };
    void connect().catch(() => {
      if (alive) setNotice("Sinkronisasi room terputus. Permainan lokal tetap berjalan.");
    });
    return () => {
      alive = false;
      window.removeEventListener("message", onRoomMessage);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [roomContext, sessionId, slug]);

  useEffect(() => {
    if (!safeLaunch || !slug) return;
    let active = true;
    setStarting(true);
    setSessionError("");
    setSessionId("");
    activeSessionIdRef.current = "";
    const start = async () => {
      try {
        const supabase = createClient();
        if (isAethelgard) {
          const { data: bankData, error: bankError } = await supabase.functions.invoke("universe-games", {
            body: { action: "aethelgard-question-pack" },
          });
          if (bankError || !bankData || bankData.error) throw new Error(bankData?.error || bankError?.message || "Bank soal Aethelgard belum dapat dimuat.");
          if (bankData.questionBank && typeof bankData.questionBank === "object" && !Array.isArray(bankData.questionBank)) {
            if (active) setAethelgardQuestionBank(bankData.questionBank);
          } else {
            if (active) setAethelgardQuestionBank({});
          }
          const { data: sessionData, error: sessionError } = await supabase.functions.invoke("universe-games", {
            body: { action: "start", slug },
          });
          if (sessionError || !sessionData || sessionData.error ||
              typeof sessionData.sessionId !== "string" || !uuidPattern.test(sessionData.sessionId)) {
            throw new Error(sessionData?.error || sessionError?.message || "Sesi hasil Aethelgard belum dapat dimulai.");
          }
          if (active) {
            activeSessionIdRef.current = sessionData.sessionId;
            setSessionId(sessionData.sessionId);
          }
          return;
        }
        const { data, error } = await supabase.functions.invoke("universe-games", {
          body: { action: "start", slug },
        });
        if (error || !data || data.error) throw new Error(data?.error || error?.message || "Sesi game belum dapat dimulai.");
        if (typeof data.sessionId !== "string" || !uuidPattern.test(data.sessionId)) {
          throw new Error("Sesi game dari server tidak valid.");
        }
        if (active) {
          activeSessionIdRef.current = data.sessionId;
          setSessionId(data.sessionId);
        }
      } catch (error) {
        if (active) setSessionError(error instanceof Error ? error.message : "Sesi game belum dapat dimulai.");
      } finally {
        if (active) setStarting(false);
      }
    };
    void start();
    return () => { active = false; };
  }, [safeLaunch, slug, isAethelgard]);

  const persistSaveQueue = useCallback(() => {
    try {
      window.localStorage.setItem("grisan-universe:pending-results:v1", JSON.stringify(saveQueueRef.current));
    } catch {
      // Storage may be unavailable; in-memory saving still continues.
    }
  }, []);

  const drainSaveQueue = useCallback(async () => {
    if (processingSaveQueueRef.current) return;
    processingSaveQueueRef.current = true;
    setSaving(true);

    try {
      while (saveQueueRef.current.length > 0) {
        const result = saveQueueRef.current[0];
        if (handledSessionsRef.current.has(result.sessionId)) {
          saveQueueRef.current.shift();
          queuedSessionsRef.current.delete(result.sessionId);
          continue;
        }

        try {
          const supabase = createClient();
          const { data, error } = await supabase.functions.invoke("universe-games", {
            body: { action: "complete", sessionId: result.sessionId, answers: result.answers, score: result.score ?? 0, ...(result.metrics ? { metrics: result.metrics } : {}) },
          });
          if (error || !data || data.error) throw new Error(data?.error || error?.message || "Hasil belum dapat disimpan.");

          const response = data.result as {
            pointsAwarded?: number;
            correctCount?: number;
            totalQuestions?: number;
            duplicate?: boolean;
            nativeScore?: number;
            objectiveBonus?: number;
            timeBonus?: number;
            scoreBonus?: number;
            elapsedMs?: number;
          } | undefined;
          handledSessionsRef.current.add(result.sessionId);
          queuedSessionsRef.current.delete(result.sessionId);
          saveQueueRef.current.shift();
          persistSaveQueue();
          setSaved({
            pointsAwarded: Number(response?.pointsAwarded ?? 0),
            duplicate: Boolean(response?.duplicate),
            correctCount: Number(response?.correctCount ?? 0),
            totalQuestions: Number(response?.totalQuestions ?? result.answers.length),
            nativeScore: Number(response?.nativeScore ?? 0),
            objectiveBonus: Number(response?.objectiveBonus ?? 0),
            timeBonus: Number(response?.timeBonus ?? 0),
            scoreBonus: Number(response?.scoreBonus ?? 0),
            elapsedMs: Number(response?.elapsedMs ?? 0),
          });
          setNotice("Poin permainan berhasil dicatat! Mau main lagi?");
        } catch {
          setSaved(null);
          setPending(result);
          setNotice("Hasil belum tersimpan. Permainan tetap berjalan; tekan Coba Simpan Lagi saat koneksi tersedia.");
          break;
        }
      }
    } finally {
      persistSaveQueue();
      setPending(saveQueueRef.current[0] ?? null);
      processingSaveQueueRef.current = false;
      setSaving(false);
    }
  }, [persistSaveQueue]);

  const trackSave = useCallback((result: GameResult) => {
    if (handledSessionsRef.current.has(result.sessionId) || queuedSessionsRef.current.has(result.sessionId)) return;
    queuedSessionsRef.current.add(result.sessionId);
    saveQueueRef.current.push(result);
    persistSaveQueue();
    setPending(saveQueueRef.current[0] ?? null);
    void drainSaveQueue();
  }, [drainSaveQueue, persistSaveQueue]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("grisan-universe:pending-results:v1");
      const stored = raw ? JSON.parse(raw) : [];
      if (Array.isArray(stored)) {
        for (const item of stored) {
          if (!item || typeof item !== "object" || typeof item.slug !== "string" ||
              typeof item.sessionId !== "string" || !uuidPattern.test(item.sessionId) ||
              !Array.isArray(item.answers) || item.answers.length > 5 ||
              item.answers.some((answer: unknown) => !Number.isInteger(answer) || Number(answer) < 0 || Number(answer) > 3) ||
              (item.score !== undefined && (!Number.isInteger(item.score) || Number(item.score) < 0 || Number(item.score) > 1000000000)) ||
              (item.metrics !== undefined && (!item.metrics || !Number.isInteger(item.metrics.correctCount) || item.metrics.correctCount < 0 || item.metrics.correctCount > 20 ||
                !Number.isInteger(item.metrics.totalQuestions) || item.metrics.totalQuestions < 0 || item.metrics.totalQuestions > 20 ||
                item.metrics.correctCount > item.metrics.totalQuestions || typeof item.metrics.objectiveCompleted !== "boolean" ||
                !Number.isInteger(item.metrics.elapsedMs) || item.metrics.elapsedMs < 1 || item.metrics.elapsedMs > 7200000)) ||
              queuedSessionsRef.current.has(item.sessionId) || handledSessionsRef.current.has(item.sessionId)) continue;
          const result: GameResult = { type: "grisan-universe:game-complete", slug: item.slug, sessionId: item.sessionId, answers: item.answers, score: Number.isInteger(item.score) ? Number(item.score) : 0, ...(item.metrics ? { metrics: item.metrics } : {}) };
          queuedSessionsRef.current.add(result.sessionId);
          saveQueueRef.current.push(result);
        }
      }
    } catch {
      // Ignore malformed or unavailable local storage; current gameplay remains available.
    }

    if (saveQueueRef.current.length > 0) {
      setPending(saveQueueRef.current[0]);
      void drainSaveQueue();
    }
    const retryWhenOnline = () => { void drainSaveQueue(); };
    window.addEventListener("online", retryWhenOnline);
    return () => window.removeEventListener("online", retryWhenOnline);
  }, [drainSaveQueue]);

  useEffect(() => {
    if (!sessionId) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const value = event.data as { type?: string; slug?: string; sessionId?: string; answers?: unknown; score?: unknown; metrics?: unknown; requestId?: string } | null;
      if (!value || typeof value !== "object") return;

      if (value.type === "grisan-universe:game-next-round") {
        if (value.slug !== slug || value.sessionId !== activeSessionIdRef.current ||
            typeof value.requestId !== "string" || value.requestId.length > 100 || roundRequestsRef.current.has(value.requestId)) return;
        roundRequestsRef.current.add(value.requestId);
        void (async () => {
          try {
            // Result saving runs independently in the background queue.
            // A new round must never wait for the previous round's network write.
            const supabase = createClient();
            const { data, error } = await supabase.functions.invoke("universe-games", {
              body: { action: "start", slug },
            });
            if (error || !data || data.error ||
                typeof data.sessionId !== "string" || !uuidPattern.test(data.sessionId)) {
              throw new Error(data?.error || error?.message || "Sesi ronde baru belum tersedia.");
            }
            activeSessionIdRef.current = data.sessionId;
            setSessionId(data.sessionId);
            iframeRef.current?.contentWindow?.postMessage({
              type: "grisan-universe:game-session",
              slug,
              sessionId: data.sessionId,
              requestId: value.requestId,
            }, window.location.origin);
            if (saveQueueRef.current.length === 0) setNotice("");
          } catch {
            iframeRef.current?.contentWindow?.postMessage({
              type: "grisan-universe:game-session-error",
              requestId: value.requestId,
            }, window.location.origin);
            setNotice("Sesi ronde baru belum tersedia. Hasil ronde sebelumnya tetap berada di antrean penyimpanan.");
          } finally {
            roundRequestsRef.current.delete(value.requestId!);
          }
        })();
        return;
      }

      if (value.type !== "grisan-universe:game-complete") return;
      if (value.slug !== slug || value.sessionId !== activeSessionIdRef.current) return;
      if (!Array.isArray(value.answers) || value.answers.length > 5 ||
          value.answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer > 3)) return;
      if (value.score !== undefined && (!Number.isInteger(value.score) || Number(value.score) < 0 || Number(value.score) > 1000000000)) return;
      if (value.metrics !== undefined) {
        const metrics = value.metrics as { correctCount?: unknown; totalQuestions?: unknown; objectiveCompleted?: unknown; elapsedMs?: unknown };
        if (!metrics || !Number.isInteger(metrics.correctCount) || Number(metrics.correctCount) < 0 || Number(metrics.correctCount) > 20 ||
            !Number.isInteger(metrics.totalQuestions) || Number(metrics.totalQuestions) < 0 || Number(metrics.totalQuestions) > 20 ||
            Number(metrics.correctCount) > Number(metrics.totalQuestions) || typeof metrics.objectiveCompleted !== "boolean" ||
            !Number.isInteger(metrics.elapsedMs) || Number(metrics.elapsedMs) < 1 || Number(metrics.elapsedMs) > 7200000) return;
      }
      trackSave(value as GameResult);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug, sessionId, trackSave]);

  const sendRoomContextToGame = () => {
    if (!roomContext) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const injectRunnerProgressAdapter = () => {
      if (!["dikejar-macan", "charlie-sirkus-3d", "serpentine-3d", "ular-pecahan-fraction-io", "tantangan-ingatan"].includes(slug) ||
          doc.getElementById("grisan-runner-room-progress-adapter")) return;
      const adapter = doc.createElement("script");
      adapter.id = "grisan-runner-room-progress-adapter";
      adapter.src = "/games/runner-room-progress-adapter.js?slug=" + encodeURIComponent(slug);
      doc.body.appendChild(adapter);
    };
    const sendContext = () => {
      iframeRef.current?.contentWindow?.postMessage({
        type: "grisan-universe:room-context", slug, ...roomContext,
      }, window.location.origin);
      injectRunnerProgressAdapter();
    };
    if (doc.getElementById("grisan-room-game-sync-bridge")) { sendContext(); return; }
    const script = doc.createElement("script");
    script.id = "grisan-room-game-sync-bridge";
    script.src = "/games/room-game-sync-bridge.js";
    script.onload = sendContext;
    doc.head.appendChild(script);
  };

  useEffect(() => {
    if (roomContext && sessionId) sendRoomContextToGame();
  }, [roomContext, sessionId, slug]);

  const sendSessionToGame = () => {
    if (isAdapterGame) {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      if (doc.getElementById("grisan-native-result-adapter")) {
        sendRoomContextToGame();
        return;
      }
      const bridge = doc.createElement("script");
      bridge.src = "/games/universe-result-bridge.js";
      bridge.onload = () => {
        const adapter = doc.createElement("script");
        adapter.id = "grisan-native-result-adapter";
        adapter.src = "/games/native-game-result-adapter.js?slug=" + encodeURIComponent(slug);
        adapter.onload = () => {
          const target = iframeRef.current?.contentWindow;
          target?.postMessage({ type: "grisan-universe:game-session", slug, sessionId }, window.location.origin);
          if (isAethelgard) target?.postMessage(
            { type: "grisan-universe:aethelgard-question-bank", questionBank: aethelgardQuestionBank },
            window.location.origin
          );
          sendRoomContextToGame();
        };
        doc.body.appendChild(adapter);
      };
      doc.head.appendChild(bridge);
      return;
    }
    iframeRef.current?.contentWindow?.postMessage(
      { type: "grisan-universe:game-session", slug, sessionId },
      window.location.origin
    );
    sendRoomContextToGame();
  };

  return (
    <main style={{ minHeight: "100vh", background: "#10172b", color: "#fff", display: "flex", flexDirection: "column" }}>
      {slug === "legenda-pecahan-3d" ? <style>{".universe-broadcast-widget{display:none!important}"}</style> : null}
      <header style={{ height: isNative3DGame ? 0 : 52, display: isNative3DGame ? "none" : "flex", flexShrink: 0, alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#182441", gap: 12 }}>
        <Link href={roomReturnUrl} style={{ color: "#fff", fontWeight: 800, textDecoration: "none" }}>{roomReturnUrl === "/games" ? "← HUB GAME" : "← KEMBALI KE ROOM"}</Link>
        <strong style={{ color: "#fcd34d", letterSpacing: 1 }}>GRISAN UNIVERSE</strong>
      </header>
      {safeLaunch && (isAethelgard ? !starting : Boolean(sessionId)) ? (
        <iframe
          ref={iframeRef}
          title="Permainan Grisan Universe"
          src={safeLaunch}
          onLoad={sendSessionToGame}
          style={{ border: 0, width: "100%", height: isNative3DGame ? "100vh" : "calc(100vh - 52px)", background: "#10172b" }}
          allow="autoplay; fullscreen"
        />
      ) : (
        <section role={sessionError ? "alert" : "status"} style={{ padding: 24 }}>
          <p>{sessionError || (safeLaunch ? (starting ? "Menyiapkan sesi permainan…" : "Sesi game belum tersedia.") : "Alamat permainan tidak valid.")}</p>
          {sessionError ? <button onClick={() => window.location.reload()} style={{ padding: "8px 12px", borderRadius: 10 }}>Coba lagi</button> : null}
          <p><Link href="/games" style={{ color: "#fcd34d" }}>Kembali ke Hub Game</Link></p>
        </section>
      )}

      {roomContext && roomPlayerProgress.length > 0 && (
        <aside aria-label="Progres pemain lain di room" style={{
          position: "fixed", zIndex: 18, top: ["ular-pecahan-fraction-io", "tantangan-ingatan"].includes(slug) ? 150 : 88, left: "50%", transform: "translateX(-50%)",
          width: "min(94vw, 340px)", maxHeight: "22vh", overflowY: "auto", pointerEvents: "none",
          padding: 8, borderRadius: 12, color: "#fff", background: "rgba(9, 20, 38, .88)",
          border: "1px solid rgba(253, 230, 138, .65)", boxShadow: "0 5px 20px #0007",
          fontSize: 11, lineHeight: 1.35,
        }}>
          <strong style={{ display: "block", color: "#fde68a", marginBottom: 4, letterSpacing: .5 }}>
            PROGRES PEMAIN ROOM
          </strong>
          {roomPlayerProgress.map((player, index) => (
            <div key={player.senderId} style={{ padding: "4px 0", borderTop: "1px solid #ffffff24" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong>Pemain {index + 1}</strong>
                <strong>{slug === "tantangan-ingatan" ? player.score + " langkah" : player.score.toLocaleString("id-ID") + " skor"}</strong>
              </div>
              <div style={{ color: "#dbeafe" }}>
                {slug === "tantangan-ingatan" ? "Pasangan " + player.progress + "/6 · Waktu " + Math.floor(player.coins / 60).toString().padStart(2, "0") + ":" + (player.coins % 60).toString().padStart(2, "0") : (slug === "dikejar-macan" || slug === "kotak-ilmu-racing-v1" || slug === "kotak-ilmu-racing-v2" ? "Pos Kuis" : slug === "serpentine-3d" ? "Apel" : slug === "ular-pecahan-fraction-io" ? "Pecahan benar" : "Ring Api") + " " + player.progress + (slug === "serpentine-3d" || slug === "ular-pecahan-fraction-io" ? "" : "/5")}
                {slug !== "serpentine-3d" && slug !== "ular-pecahan-fraction-io" && slug !== "tantangan-ingatan" ? <>{" · "}🪙 {player.coins}</> : null}
                {player.lives !== null ? <>{" · "}❤️ {player.lives}</> : null}
                {" · "}{player.status === "finished" ? "Selesai" : player.status === "paused" ? "Jeda" : player.status === "ready" ? "Siap" : "Bermain"}
              </div>
            </div>
          ))}
        </aside>
      )}

      {notice && (
        <aside role="status" style={{ position: "fixed", zIndex: 20, left: 12, right: 12, bottom: 12, maxWidth: 520, margin: "0 auto", padding: 14, borderRadius: 16, background: saved ? "#14532d" : "#7c2d12", boxShadow: "0 8px 30px #0008" }}>
          <strong>{notice}</strong>
          {saved && <p style={{ margin: "6px 0 0" }}>
            +{saved.pointsAwarded} Poin Universe · {isAdapterGame ? saved.correctCount + "/" + saved.totalQuestions + " benar/pasangan" : saved.correctCount + "/" + saved.totalQuestions + " benar"}
            {isAdapterGame ? " · Skor game " + saved.nativeScore : ""}
            {saved.objectiveBonus ? " · Objective +" + saved.objectiveBonus + " XP" : ""}
            {saved.timeBonus ? " · Rekor waktu +" + saved.timeBonus + " XP" : ""}
            {saved.scoreBonus ? " · Konversi skor game +" + saved.scoreBonus + " XP" : ""}
            {saved.elapsedMs ? " · " + Math.floor(saved.elapsedMs / 60000).toString().padStart(2, "0") + ":" + Math.floor((saved.elapsedMs % 60000) / 1000).toString().padStart(2, "0") : ""}
            {saved.duplicate ? " · hasil sebelumnya sudah tercatat" : ""}
          </p>}
          {pending && !saving && !saved && (
            <button onClick={() => void drainSaveQueue()} style={{ marginTop: 10, padding: "8px 12px", borderRadius: 10, background: "#fff", color: "#7c2d12", fontWeight: 800 }}>
              Coba Simpan Lagi
            </button>
          )}
        </aside>
      )}
    </main>
  );
}
