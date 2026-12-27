export function pruneFinishedPlayerIds(finishedPlayerIds, currentPlayerIds) {
  if (!Array.isArray(finishedPlayerIds) || !Array.isArray(currentPlayerIds)) return [];
  const current = new Set(currentPlayerIds.filter((id) => typeof id === "string" && id.length > 0));
  return [...new Set(finishedPlayerIds.filter((id) => typeof id === "string" && current.has(id)))];
}

export function areAllCurrentPlayersFinished(currentPlayerIds, finishedPlayerIds) {
  if (!Array.isArray(currentPlayerIds) || currentPlayerIds.length === 0) return false;
  const finished = new Set(pruneFinishedPlayerIds(finishedPlayerIds, currentPlayerIds));
  return currentPlayerIds.every((id) => finished.has(id));
}
