(() => {
  "use strict";
  const bridge = window.GrisanUniverseRoom;
  if (!bridge || window.GrisanUniverseRunnerRoomAdapter) return;

  const scriptUrl = document.currentScript?.src || "";
  const slug = new URL(scriptUrl, window.location.href).searchParams.get("slug");
  const configs = {
    "dikejar-macan": {
      progressId: "hud-quiz-progress",
      progressPattern: /(?:Pos Kuis:\s*)?(\d+)\s*\/\s*5/i,
      scoreId: "hud-score",
      coinsId: "hud-coins",
      livesId: "hud-lives",
      startId: "start-screen",
      pauseId: "pause-screen",
      gameOverId: "gameover-screen",
      victoryId: "victory-screen",
    },
    "charlie-sirkus-3d": {
      progressId: "hud-rings",
      scoreId: "hud-score",
      coinsId: "hud-coins",
      livesId: "hud-lives",
      startId: "start-screen",
      pauseId: "pause-screen",
      gameOverId: "gameover-screen",
      victoryId: "victory-screen",
    },
    "serpentine-3d": {
      scoreId: "score",
      startId: "start",
      pauseId: "pause",
      gameOverId: "end",
    },
    "ular-pecahan-fraction-io": {
      scoreId: "hudScore",
      progressId: "hudQuestionNum",
      progressPattern: /Soal\s+(\d+)\s*\/\s*(\d+)/i,
      finalCorrectId: "finalCorrect",
      startId: "startScreen",
      gameOverId: "gameOverScreen",
    },
    "tantangan-ingatan": {
      scoreId: "moves",
      timeId: "timer",
      progressId: "pairs",
      progressPattern: /(\d+)\s*\/\s*(\d+)/,
      startId: "start",
      finishId: "finish",
    },
    "kotak-ilmu-racing-v1": {
      scoreId: "hud-score",
      coinsId: "hud-coins",
      progressId: "hud-quiz-pos",
      startId: "select-screen",
      pauseId: "pause-screen",
      gameOverId: "result-screen",
    },
    "kotak-ilmu-racing-v2": {
      scoreId: "hud-score",
      coinsId: "hud-coins",
      progressId: "hud-quiz-pos",
      startId: "select-screen",
      pauseId: "pause-screen",
      gameOverId: "result-screen",
    },
  };
  const config = configs[slug];
  if (!config) return;

  const element = (id) => document.getElementById(id);
  const visible = (id) => {
    const node = element(id);
    return Boolean(node && !node.classList.contains("hidden"));
  };
  const number = (id, fallback = 0) => {
    const node = element(id);
    if (!node) return fallback;
    const parsed = Number.parseInt((node.textContent || "").replace(/[^0-9-]/g, ""), 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };
  const lives = () => {
    const node = element(config.livesId);
    if (!node || slug === "serpentine-3d") return null;
    if (slug === "dikejar-macan") {
      const hearts = (node.textContent || "").match(/❤️/g);
      return hearts ? Math.min(3, hearts.length) : 0;
    }
    return Math.min(3, node.querySelectorAll("span:not(.opacity-25)").length);
  };
  const clockSeconds = (id) => {
    const value = (element(id)?.textContent || "").trim();
    const parts = value.split(":").map((part) => Number.parseInt(part, 10));
    if (!parts.length || parts.some((part) => !Number.isFinite(part) || part < 0)) return 0;
    return Math.min(86400, parts.reduce((total, part) => total * 60 + part, 0));
  };
  const progress = (status) => {
    if (slug === "tantangan-ingatan") {
      const match = (element(config.progressId)?.textContent || "").match(config.progressPattern);
      return match ? Math.max(0, Math.min(6, Number(match[1]))) : 0;
    }
    if (slug === "ular-pecahan-fraction-io") {
      const match = (element(config.progressId)?.textContent || "").match(config.progressPattern);
      const question = match ? Number(match[1]) : null;
      const total = match ? Number(match[2]) : 0;
      if (status !== previousStatus) {
        if (status === "ready") { fractionProgress = 0; lastFractionQuestion = null; }
        if (status === "playing" && previousStatus !== "playing") {
          fractionProgress = 0;
          lastFractionQuestion = question;
        }
        previousStatus = status;
      }
      if (status === "playing" && question !== null && total > 0) {
        if (lastFractionQuestion === null) lastFractionQuestion = question;
        else if (question !== lastFractionQuestion) {
          const delta = (question - lastFractionQuestion + total) % total;
          if (delta > 0 && delta < total) fractionProgress = Math.min(500, fractionProgress + delta);
          lastFractionQuestion = question;
        }
      }
      if (status === "finished") fractionProgress = Math.min(500, number(config.finalCorrectId, fractionProgress));
      return fractionProgress;
    }
    if (slug === "serpentine-3d") return Math.max(0, Math.min(500, Math.floor(number(config.scoreId) / 10)));
    const node = element(config.progressId);
    if (!node) return 0;
    if (slug === "dikejar-macan") {
      const match = (node.textContent || "").match(config.progressPattern);
      return match ? Math.max(0, Math.min(5, Number(match[1]))) : 0;
    }
    return Math.max(0, Math.min(5, number(config.progressId)));
  };
  const readStatus = () => {
    if (visible(config.gameOverId) || visible(config.victoryId) || visible(config.finishId)) return "finished";
    if (slug === "serpentine-3d") {
      if (visible(config.startId)) return "ready";
      return element(config.pauseId)?.textContent?.trim() === "▶" ? "paused" : "playing";
    }
    if (visible(config.pauseId)) return "paused";
    if (visible(config.startId)) return "ready";
    return "playing";
  };

  let fractionProgress = 0;
  let lastFractionQuestion = null;
  let previousStatus = null;
  let lastSignature = "";
  let lastSentAt = 0;
  let active = true;
  const publish = () => {
    if (!active || !bridge.getContext()) return;
    const status = readStatus();
    const memoryGame = slug === "tantangan-ingatan";
    const data = {
      kind: "runner-progress",
      score: number(config.scoreId),
      coins: memoryGame ? clockSeconds(config.timeId) : number(config.coinsId),
      progress: progress(status),
      lives: memoryGame ? null : lives(),
      status,
    };
    const signature = JSON.stringify(data);
    const now = Date.now();
    if (signature === lastSignature && now - lastSentAt < 4000) return;
    if (bridge.send("player_action", data)) {
      lastSignature = signature;
      lastSentAt = now;
    }
  };

  const stop = () => {
    active = false;
    window.clearInterval(timer);
  };
  const timer = window.setInterval(publish, 1000);
  bridge.on("context", publish);
  bridge.on("error", () => { lastSentAt = 0; });
  window.addEventListener("pagehide", stop, { once: true });
  window.GrisanUniverseRunnerRoomAdapter = Object.freeze({ publish, stop });
  publish();
})();
