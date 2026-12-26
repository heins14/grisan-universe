export function pruneFinishedPlayerIds(
  finishedPlayerIds: string[],
  currentPlayerIds: string[],
): string[];

export function areAllCurrentPlayersFinished(
  currentPlayerIds: string[],
  finishedPlayerIds: string[],
): boolean;
