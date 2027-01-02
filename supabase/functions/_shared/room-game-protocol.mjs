const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EVENT_TYPES = new Set(["player_action", "state_snapshot", "player_ready", "player_finished"]);
const MAX_DATA_BYTES = 4096;

export function validateRoomGameEvent(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return "invalid_event";
  const { roomId, matchId, gameSlug, playerId, eventId, eventType, seq, data, isHost } = input;
  if (typeof roomId !== "string" || !UUID.test(roomId)) return "invalid_room";
  if (typeof matchId !== "string" || !UUID.test(matchId)) return "invalid_match";
  if (typeof gameSlug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameSlug)) return "invalid_game";
  if (typeof playerId !== "string" || !UUID.test(playerId)) return "invalid_player";
  if (typeof eventId !== "string" || !UUID.test(eventId)) return "invalid_event_id";
  if (!EVENT_TYPES.has(eventType)) return "invalid_event_type";
  if (!Number.isSafeInteger(seq) || seq < 1 || seq > 1000000000) return "invalid_sequence";
  if (eventType === "state_snapshot" && isHost !== true) return "host_required";
  if (!data || typeof data !== "object" || Array.isArray(data)) return "invalid_payload";
  let serialized;
  try { serialized = JSON.stringify(data); } catch { return "invalid_payload"; }
  if (typeof serialized !== "string" || serialized.length > MAX_DATA_BYTES) return "payload_too_large";
  return null;
}

export const ROOM_GAME_EVENT_TYPES = Object.freeze([...EVENT_TYPES]);
export const ROOM_GAME_EVENT_MAX_BYTES = MAX_DATA_BYTES;
