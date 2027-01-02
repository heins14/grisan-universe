(() => {
  let activeSession = null;
  let roundCompleted = false;
  const pendingRounds = new Map();

  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || event.origin !== window.location.origin) return;
    const value = event.data;
    if (!value || typeof value !== "object") return;

    if (value.type === "grisan-universe:game-session") {
      if (typeof value.slug !== "string" || typeof value.sessionId !== "string") return;
      activeSession = { slug: value.slug, sessionId: value.sessionId };
      if (typeof value.requestId === "string" && pendingRounds.has(value.requestId)) {
        const resolve = pendingRounds.get(value.requestId);
        pendingRounds.delete(value.requestId);
        roundCompleted = false;
        resolve(true);
      }
      return;
    }

    if (value.type === "grisan-universe:game-session-error" && typeof value.requestId === "string") {
      const resolve = pendingRounds.get(value.requestId);
      if (resolve) {
        pendingRounds.delete(value.requestId);
        resolve(false);
      }
    }
  });

  window.GrisanUniverseResult = {
    submit(result) {
      if (window.parent === window || !activeSession || !result || roundCompleted) return false;
      const metrics = result.metrics;
      const validMetrics = !metrics || (
        Number.isInteger(metrics.correctCount) && metrics.correctCount >= 0 && metrics.correctCount <= 20 &&
        Number.isInteger(metrics.totalQuestions) && metrics.totalQuestions >= 0 && metrics.totalQuestions <= 20 &&
        metrics.correctCount <= metrics.totalQuestions &&
        typeof metrics.objectiveCompleted === "boolean" &&
        Number.isInteger(metrics.elapsedMs) && metrics.elapsedMs >= 1 && metrics.elapsedMs <= 7200000
      );
      if (result.slug !== activeSession.slug || !Array.isArray(result.answers) ||
          result.answers.length > 5 ||
          result.answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3) ||
          !validMetrics) return false;
      roundCompleted = true;
      window.GrisanUniverseRoom?.send("player_finished", {
        score: Number.isInteger(result.score) ? result.score : 0,
        answerCount: metrics?.totalQuestions ?? result.answers.length,
      });
      window.parent.postMessage({
        type: "grisan-universe:game-complete",
        slug: activeSession.slug,
        sessionId: activeSession.sessionId,
        answers: result.answers.slice(),
        score: Number.isInteger(result.score) ? result.score : 0,
        ...(metrics ? { metrics: { ...metrics } } : {})
      }, window.location.origin);
      return true;
    },
    requestNextRound() {
      if (window.parent === window || !activeSession || !roundCompleted) return Promise.resolve(true);
      const requestId = window.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2);
      return new Promise((resolve) => {
        const timeout = window.setTimeout(() => {
          pendingRounds.delete(requestId);
          resolve(false);
        }, 15000);
        pendingRounds.set(requestId, (ready) => {
          window.clearTimeout(timeout);
          resolve(ready);
        });
        window.parent.postMessage({
          type: "grisan-universe:game-next-round",
          slug: activeSession.slug,
          sessionId: activeSession.sessionId,
          requestId
        }, window.location.origin);
      });
    }
  };
})();
