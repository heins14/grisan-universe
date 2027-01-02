(() => {
  "use strict";

  const slug = new URLSearchParams(document.currentScript?.src.split("?")[1] || "").get("slug");
  const configs = {
    "aethelgard-edu-rpg-3d": { kind: "aethelgard3d" },
    "aethelgard-edu-rpg": { kind: "aethelgard2d" },
    "legenda-pecahan-3d": { kind: "overlay", id: "gameover-modal", scoreId: "mvp-score" },
    "tarik-tambang-3d": { kind: "overlay", id: "finish", scoreId: "winnerText", scoreMode: "sum" },
    "tarik-tambang-3d-v2": { kind: "overlay", id: "win-screen", scoreIds: ["win-score-blue", "win-score-red"], scoreMode: "sum" },
    "kotak-ilmu-racing-v1": { kind: "overlay", id: "result-screen", scoreId: "res-score" },
    "kotak-ilmu-racing-v2": { kind: "overlay", id: "result-screen", scoreId: "res-score" },
    "monopoli-edukasi-3d": { kind: "overlay", id: "end-modal", scoreId: "winner-subtitle" },
    "ular-pecahan-fraction-io": { kind: "overlay", id: "gameOverScreen", scoreId: "finalScore" },
    "serpentine-3d": { kind: "overlay", id: "end", scoreId: "finalScore" },
    "tantangan-ingatan": { kind: "overlay", id: "finish", scoreId: "pairs" },
  };
  const config = configs[slug];
  if (!config) return;

  let submitted = false;
  let matchWasVisible = false;
  let requestingNext = false;

  const numbers = (value) => (String(value || "").match(/\\d[\\d.,]*/g) || []).map((token) => Number(token.replace(/[.,]/g, "")));
  const readScore = () => {
    if (config.scoreIds) {
      return config.scoreIds.reduce((total, id) => total + Number(document.getElementById(id)?.textContent || 0), 0);
    }
    const value = document.getElementById(config.scoreId)?.textContent || "0";
    const found = numbers(value);
    if (config.scoreMode === "sum") return found.reduce((total, number) => total + number, 0);
    return found[0] || 0;
  };

  const submit = (score = 0) => {
    if (submitted || !window.GrisanUniverseResult) return false;
    const accepted = window.GrisanUniverseResult.submit({
      slug,
      answers: [0],
      score: Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
    });
    if (accepted) submitted = true;
    return accepted;
  };

  const requestNext = () => {
    if (!submitted || requestingNext || !window.GrisanUniverseResult) return;
    requestingNext = true;
    Promise.resolve(window.GrisanUniverseResult.requestNextRound())
      .then((ready) => {
        if (ready) submitted = false;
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

  const observeAethelgard = (completionText) => {
    const dialog = document.getElementById("npcModalText");
    if (!dialog) return;
    const check = () => {
      if ((dialog.textContent || "").includes(completionText)) {
        const gold = Number(document.getElementById("hudGold")?.textContent || 0);
        submit(gold);
      }
    };
    new MutationObserver(check).observe(dialog, { childList: true, subtree: true, characterData: true });
    check();
  };

  if (config.kind === "aethelgard3d") observeAethelgard("Kamu sudah menyelesaikan misi utama!");
  else if (config.kind === "aethelgard2d") observeAethelgard("Luar biasa! Kamu sangat cerdas dan pemberani!");
  else observeOverlay();
})();
