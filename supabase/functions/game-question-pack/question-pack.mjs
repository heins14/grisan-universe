const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LETTERS = "ABCDEF";

function hash(value) {
  let result = 2166136261;
  for (const character of String(value)) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function plainText(value) {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeAssignedQuestion(payload) {
  if (!payload || typeof payload !== "object" ||
      payload.question_type !== "multiple_choice" ||
      typeof payload.id !== "string" || !UUID.test(payload.id) ||
      /<(?:img|video|audio)\b/i.test(String(payload.question_text ?? "")) ||
      (typeof payload.image_url === "string" && payload.image_url.trim())) return null;

  const question = plainText(payload.question_text);
  if (!question || question.length > 8000 ||
      !Array.isArray(payload.options) || payload.options.length !== 4) return null;

  const options = [];
  const seen = new Set();
  for (const option of payload.options) {
    if (!option || typeof option !== "object" ||
        typeof option.key !== "string" || !LETTERS.includes(option.key) ||
        seen.has(option.key) || typeof option.text !== "string" ||
        (typeof option.image_url === "string" && option.image_url.trim())) return null;
    const text = plainText(option.text);
    if (!text || text.length > 2000) return null;
    seen.add(option.key);
    options.push(text);
  }

  const answerKey = typeof payload.correct_option === "string"
    ? payload.correct_option.trim().toUpperCase()
    : "";
  const answerIndex = payload.options.findIndex(option => option.key === answerKey);
  if (answerIndex < 0 || answerIndex > 3) return null;

  return {
    sourceQuestionId: payload.id,
    question,
    options,
    answerIndex,
    explanation: plainText(payload.explanation ?? "").slice(0, 3000),
  };
}

export function selectAssignedQuestionPack(rows, runId, limit = 20) {
  if (typeof runId !== "string" || !UUID.test(runId) ||
      !Number.isInteger(limit) || limit < 2 || limit > 20) return [];

  return (Array.isArray(rows) ? rows : [])
    .map(row => normalizeAssignedQuestion(row?.payload ?? row))
    .filter(Boolean)
    .sort((a, b) =>
      hash(runId + ":" + a.sourceQuestionId) - hash(runId + ":" + b.sourceQuestionId) ||
      a.sourceQuestionId.localeCompare(b.sourceQuestionId)
    )
    .slice(0, limit);
}
