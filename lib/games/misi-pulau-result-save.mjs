/** Return whether a newer completed run must wait behind the current result write. */
export function shouldQueueMissionResultSave(latestRun, inFlightRunId, savedRunId) {
  return Boolean(
    latestRun &&
    latestRun.status === "won" &&
    typeof latestRun.matchId === "string" &&
    latestRun.matchId &&
    latestRun.matchId !== inFlightRunId &&
    latestRun.matchId !== savedRunId
  );
}

/** Bound a network operation; null means the deadline elapsed. */
export async function withMissionResultTimeout(request, timeoutMs = 8000) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new RangeError("Invalid timeout");
  let timer;
  try {
    return await Promise.race([
      Promise.resolve(request),
      new Promise((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
