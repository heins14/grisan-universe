export type AssignedQuestion = {
  sourceQuestionId: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};
export function normalizeAssignedQuestion(payload: unknown): AssignedQuestion | null;
export function selectAssignedQuestionPack(rows: unknown, runId: string, limit?: number): AssignedQuestion[];
