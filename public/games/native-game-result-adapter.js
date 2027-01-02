(() => {
  "use strict";

  const slug = new URLSearchParams(document.currentScript?.src.split("?")[1] || "").get("slug");
  const supported = ["aethelgard-edu-rpg-3d", "legenda-pecahan-3d", "tarik-tambang-3d", "monopoli-edukasi-3d", "ular-pecahan-fraction-io", "serpentine-3d", "tantangan-ingatan"];
  if (!supported.includes(slug)) return;

  let submitted = false;
  let matchWasVisible = false;
  let requestingNext = false;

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

  const observeLegenda = () => {
    const modal = document.getElementById("gameover-modal");
    if (!modal) return;
    const check = () => {
      const visible = !modal.classList.contains("hidden");
      if (visible && !matchWasVisible) {
        const scoreText = document.getElementById("mvp-score")?.textContent || "0";
        const score = Number((scoreText.match(/\d+/) || ["0"])[0]);
        submit(score);
      }
      if (!visible && matchWasVisible && submitted && !requestingNext) {
        requestingNext = true;
        Promise.resolve(window.GrisanUniverseResult?.requestNextRound())
          .then((ready) => {
            if (ready) submitted = false;
          })
          .finally(() => { requestingNext = false; });
      }
      matchWasVisible = visible;
    };
    new MutationObserver(check).observe(modal, { attributes: true, attributeFilter: ["class"] });
    check();
  };

  const observeAethelgard = () => {
    const dialog = document.getElementById("npcModalText");
    if (!dialog) return;
    const check = () => {
      if ((dialog.textContent || "").includes("Kamu sudah menyelesaikan misi utama!")) {
        const level = Number(document.getElementById("hudLevel")?.textContent || 1);
        const gold = Number(document.getElementById("hudGold")?.textContent || 0);
        submit(gold);
      }
    };
    new MutationObserver(check).observe(dialog, { childList: true, subtree: true, characterData: true });
    check();
  };

  const observeNativeFinish = (selector, scoreSelector) => {
    const modal = document.querySelector(selector);
    if (!modal) return;
    const check = () => {
      const style = getComputedStyle(modal);
      const visible = !modal.classList.contains("hidden") && style.display !== "none" && style.visibility !== "hidden";
      if (!visible || submitted) return;
      const text = scoreSelector ? document.querySelector(scoreSelector)?.textContent || "0" : "0";
      const parsed = Number((text.match(/\\d+/) || ["0"])[0]);
      submit(Number.isFinite(parsed) ? Math.max(0, parsed) : 0);
    };
    new MutationObserver(check).observe(modal, { attributes: true, attributeFilter: ["class", "style"], childList: true, subtree: true, characterData: true });
    check();
  };

  if (slug === "legenda-pecahan-3d") observeLegenda();
  if (slug === "aethelgard-edu-rpg-3d") observeAethelgard();
  if (slug === "tarik-tambang-3d") observeNativeFinish("#finish", "#winnerText");
  if (slug === "monopoli-edukasi-3d") observeNativeFinish("#end-modal", "#winner-subtitle");
  if (slug === "ular-pecahan-fraction-io") observeNativeFinish("#gameOverScreen", "#finalScore");
  if (slug === "serpentine-3d") observeNativeFinish("#end", "#finalScore");
  if (slug === "tantangan-ingatan") observeNativeFinish("#finish", "#moves");
})();
