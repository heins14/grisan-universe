(() => {
  "use strict";
  if (window.parent === window || window.GrisanUniverseRoom) return;
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const allowed = new Set(["player_action", "state_snapshot", "player_ready", "player_finished"]);
  const listeners = new Map();
  let context = null;
  let sequence = 0;
  const emit = (type, payload) => {
    for (const callback of listeners.get(type) || []) {
      try { callback(payload); } catch { /* A game listener must not break the bridge. */ }
    }
  };

  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || event.origin !== window.location.origin) return;
    const value = event.data;
    if (!value || typeof value !== "object") return;
    if (value.type === "grisan-universe:room-context") {
      if (typeof value.slug !== "string" || !UUID.test(value.roomId) || !UUID.test(value.matchId)) return;
      context = { slug: value.slug, roomId: value.roomId, matchId: value.matchId };
      emit("context", context);
      window.GrisanUniverseRoom?.send("player_ready", { ready: true });
      return;
    }
    if (value.type === "grisan-universe:room-event" && context &&
        value.roomId === context.roomId && value.matchId === context.matchId && value.gameSlug === context.slug) {
      emit(value.eventType, value);
      emit("event", value);
      return;
    }
    if (value.type === "grisan-universe:room-send-error") emit("error", value);
  });

  window.GrisanUniverseRoom = Object.freeze({
    getContext() { return context ? { ...context } : null; },
    on(type, callback) {
      if (typeof type !== "string" || typeof callback !== "function") return () => {};
      const set = listeners.get(type) || new Set();
      set.add(callback);
      listeners.set(type, set);
      return () => set.delete(callback);
    },
    send(eventType, data) {
      if (!context || !allowed.has(eventType) || !data || typeof data !== "object" || Array.isArray(data)) return false;
      let serialized;
      try { serialized = JSON.stringify(data); } catch { return false; }
      if (typeof serialized !== "string" || serialized.length > 4096) return false;
      sequence += 1;
      window.parent.postMessage({
        type: "grisan-universe:room-send",
        ...context,
        eventId: window.crypto.randomUUID(),
        eventType,
        seq: sequence,
        data,
      }, window.location.origin);
      return true;
    },
  });
})();