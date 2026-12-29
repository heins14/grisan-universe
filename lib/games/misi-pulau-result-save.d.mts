export declare function shouldQueueMissionResultSave(latestRun: unknown, inFlightRunId: string, savedRunId: string): boolean;
export declare function withMissionResultTimeout<T>(request: PromiseLike<T>, timeoutMs?: number): Promise<T | null>;
