(() => {
  "use strict";

  const slug = new URLSearchParams(document.currentScript?.src.split("?")[1] || "").get("slug");
  const configs = {
    "dikejar-macan": { kind: "multi-overlay", ids: ["gameover-screen", "victory-screen"], successId: "victory-screen", successScoreId: "vic-score", failureScoreId: "go-score" },
    "charlie-sirkus-3d": { kind: "multi-overlay", ids: ["gameover-screen", "victory-screen"], successId: "victory-screen", successScoreId: "vic-score", failureScoreId: "go-score" },
    "aethelgard-edu-rpg-3d": { kind: "mission", completionText: "Kamu sudah menyelesaikan misi utama!", scoreId: "hudGold", feedbackId: "quizFeedback", correctPattern: /Benar!/i, wrongPattern: /Salah!/i },
    "aethelgard-edu-rpg": { kind: "mission", completionText: "Luar biasa! Kamu sangat cerdas dan pemberani!", scoreId: "hudGold" },
    "legenda-pecahan-3d": { kind: "overlay", id: "gameover-modal", scoreId: "mvp-score", objectiveId: "go-title", objectivePattern: /KEMENANGAN|MENANG/i, feedbackId: "quiz-feedback", correctPattern: /TEPAT SEKALI/i, wrongPattern: /KURANG TEPAT/i },
    "tarik-tambang-3d": { kind: "overlay", id: "finish", scoreId: "winnerText" },
    "tarik-tambang-3d-v2": { kind: "overlay", id: "win-screen", scoreIds: ["win-score-blue", "win-score-red"] },
    "kotak-ilmu-racing-v1": { kind: "overlay", id: "result-screen", scoreId: "res-score" },
    "kotak-ilmu-racing-v2": { kind: "overlay", id: "result-screen", scoreId: "res-score" },
    "monopoli-edukasi-3d": { kind: "overlay", id: "end-modal", scoreId: "winner-subtitle" },
    "ular-pecahan-fraction-io": { kind: "overlay", id: "gameOverScreen", scoreId: "finalScore", objectiveId: "finalCorrect", objectivePattern: /[1-9]/ },
    "serpentine-3d": { kind: "overlay", id: "end", scoreId: "finalScore", objectiveId: "endTitle", objectivePattern: /Papan Penuh/i },
    "tantangan-ingatan": { kind: "overlay", id: "finish", scoreId: "pairs", fixedTotalQuestions: 6 },
  };
  const config = configs[slug];
  if (!config) return;

  let submitted = false;
  let matchWasVisible = false;
  let requestingNext = false;
  let startAt = 0;
  let correctCount = 0;
  let totalQuestions = 0;

  const numbers = (value) => (String(value || "").match(/\d[\d.,]*/g) || []).map((token) => Number(token.replace(/[.,]/g, "")));
  const readScore = () => {
    if (config.scoreIds) {
      return config.scoreIds.reduce((total, id) => total + Number(document.getElementById(id)?.textContent || 0), 0);
    }
    const value = document.getElementById(config.scoreId)?.textContent || "0";
    const found = numbers(value);
    return found[0] || 0;
  };
  const objectiveCompleted = () => {
    if (!config.objectiveId) return true;
    const value = document.getElementById(config.objectiveId)?.textContent || "";
    return config.objectivePattern.test(value);
  };
  const readMetrics = () => ({
    correctCount,
    totalQuestions: config.fixedTotalQuestions ?? totalQuestions,
    objectiveCompleted: objectiveCompleted(),
    elapsedMs: Math.max(1, Date.now() - (startAt || Date.now())),
  });
  const observeAnswerFeedback = () => {
    if (!config.feedbackId) return;
    const feedback = document.getElementById(config.feedbackId);
    if (!feedback) return;
    let lastText = "";
    const check = () => {
      const visible = !feedback.classList.contains("hidden");
      if (!visible) { lastText = ""; return; }
      const text = (feedback.textContent || "").trim();
      if (!text || text === lastText) return;
      lastText = text;
      const correct = config.correctPattern.test(text);
      if (correct || config.wrongPattern.test(text)) {
        totalQuestions = Math.min(20, totalQuestions + 1);
        if (correct) correctCount = Math.min(20, correctCount + 1);
      }
    };
    new MutationObserver(check).observe(feedback, { attributes: true, childList: true, subtree: true, characterData: true });
    check();
  };

  if (slug === "aethelgard-edu-rpg-3d") {
    const safeAreaStyle = document.createElement("style");
    safeAreaStyle.textContent = "#joystickContainer{bottom:max(12px,env(safe-area-inset-bottom))!important;left:max(12px,env(safe-area-inset-left))!important}#actionButtons{bottom:max(12px,env(safe-area-inset-bottom))!important;right:max(12px,env(safe-area-inset-right))!important}";
    document.head.appendChild(safeAreaStyle);
  }

  const beginClock = () => { if (!startAt) startAt = Date.now(); };
  window.addEventListener("pointerdown", beginClock, { once: true, capture: true });
  window.addEventListener("keydown", beginClock, { once: true, capture: true });
  window.addEventListener("grisan-native-answer", (event) => {
    const correct = Boolean(event.detail?.correct);
    if (config.fixedTotalQuestions) {
      if (correct) correctCount = Math.min(config.fixedTotalQuestions, correctCount + 1);
      return;
    }
    totalQuestions = Math.min(20, totalQuestions + 1);
    if (correct) correctCount = Math.min(20, correctCount + 1);
  });

  const submit = (score = 0, objectiveOverride) => {
    if (submitted || !window.GrisanUniverseResult) return false;
    const metrics = readMetrics();
    if (typeof objectiveOverride === "boolean") metrics.objectiveCompleted = objectiveOverride;
    const accepted = window.GrisanUniverseResult.submit({
      slug,
      answers: [],
      score: Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
      metrics,
    });
    if (accepted) submitted = true;
    return accepted;
  };

  const requestNext = () => {
    if (!submitted || requestingNext || !window.GrisanUniverseResult) return;
    requestingNext = true;
    Promise.resolve(window.GrisanUniverseResult.requestNextRound())
      .then((ready) => {
        if (ready) {
          submitted = false;
          startAt = 0;
          correctCount = 0;
          totalQuestions = 0;
        }
      })
      .finally(() => { requestingNext = false; });
  };

  const observeOverlay = () => {
    const modal = document.getElementById(config.id);
    if (!modal) return;
    const check = () => {
      const visible = !modal.classList.contains("hidden");
      if (visible && !matchWasVisible) submit(readScore());
      if (!visible && matchWasVisible) requestNext();
      matchWasVisible = visible;
    };
    new MutationObserver(check).observe(modal, { attributes: true, attributeFilter: ["class"] });
    check();
  };

  const observeMultipleOverlays = () => {
    const modals = config.ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!modals.length) return;
    const check = () => {
      const visible = modals.some((modal) => !modal.classList.contains("hidden"));
      if (visible && !matchWasVisible) {
        const successModal = document.getElementById(config.successId);
        const objective = Boolean(successModal && !successModal.classList.contains("hidden"));
        const scoreId = objective ? config.successScoreId : config.failureScoreId;
        const score = Number(document.getElementById(scoreId)?.textContent || 0);
        submit(score, objective);
      }
      if (!visible && matchWasVisible) requestNext();
      matchWasVisible = visible;
    };
    modals.forEach((modal) => new MutationObserver(check).observe(modal, { attributes: true, attributeFilter: ["class"] }));
    check();
  };

  const observeMission = () => {
    const dialog = document.getElementById("npcModalText");
    if (!dialog) return;
    const check = () => {
      if ((dialog.textContent || "").includes(config.completionText)) {
        submit(readScore(), true);
      }
    };
    new MutationObserver(check).observe(dialog, { childList: true, subtree: true, characterData: true });
    check();
  };

  observeAnswerFeedback();
  if (config.kind === "mission") observeMission();
  else if (config.kind === "multi-overlay") observeMultipleOverlays();
  else observeOverlay();
})();
