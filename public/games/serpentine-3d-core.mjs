export const GRID_SIZE = 21;
export const START_LENGTH = 3;

const QUESTION_FACTS = [
  { prompt: "6 × 7 = ?", answer: 42, choices: [36, 42, 48] },
  { prompt: "8 × 9 = ?", answer: 72, choices: [63, 72, 81] },
  { prompt: "56 ÷ 7 = ?", answer: 8, choices: [7, 8, 9] },
  { prompt: "81 ÷ 9 = ?", answer: 9, choices: [8, 9, 7] },
  { prompt: "12 × 5 = ?", answer: 60, choices: [50, 60, 70] },
  { prompt: "96 ÷ 8 = ?", answer: 12, choices: [10, 12, 14] },
  { prompt: "15 × 4 = ?", answer: 60, choices: [45, 60, 75] },
  { prompt: "100 ÷ 10 = ?", answer: 10, choices: [10, 11, 12] },
];

export function createQuestion(index = 0) {
  const fact = QUESTION_FACTS[((Number.isInteger(index) ? index : 0) % QUESTION_FACTS.length + QUESTION_FACTS.length) % QUESTION_FACTS.length];
  return { prompt: fact.prompt, answer: fact.answer, choices: [...fact.choices] };
}

export function createInitialSnake() {
  const center = Math.floor(GRID_SIZE / 2);
  return [{ x: center, z: center }, { x: center - 1, z: center }, { x: center - 2, z: center }];
}

export function isOppositeDirection(current, next) {
  return Boolean(current && next && current.x + next.x === 0 && current.z + next.z === 0);
}


export function getNextQueuedDirection(current, queued, next) {
  const isCardinal = (direction) => Boolean(
    direction &&
    Number.isInteger(direction.x) &&
    Number.isInteger(direction.z) &&
    Math.abs(direction.x) + Math.abs(direction.z) === 1
  );
  const safeCurrent = isCardinal(current) ? current : null;
  const safeQueued = isCardinal(queued) ? queued : safeCurrent;
  if (!isCardinal(next)) return safeQueued;
  if (safeQueued && safeCurrent && (safeQueued.x !== safeCurrent.x || safeQueued.z !== safeCurrent.z)) return safeQueued;
  if (isOppositeDirection(safeCurrent, next)) return safeQueued || safeCurrent;
  return next;
}

export function nextHeadPosition(head, direction) {
  if (!head || !direction || !Number.isFinite(head.x) || !Number.isFinite(head.z)) return null;
  return { x: head.x + direction.x, z: head.z + direction.z };
}

export function isInsideGrid(position, size = GRID_SIZE) {
  return Boolean(position && Number.isInteger(position.x) && Number.isInteger(position.z) && position.x >= 0 && position.z >= 0 && position.x < size && position.z < size);
}

export function hitsSnake(position, snake, willGrow = false) {
  if (!position || !Array.isArray(snake)) return false;
  const body = willGrow ? snake : snake.slice(0, -1);
  return body.some((segment) => segment.x === position.x && segment.z === position.z);
}

export function applySnakeStep(snake, nextHead, grow = false) {
  if (!Array.isArray(snake) || snake.length === 0 || !nextHead) return [];
  return [nextHead, ...snake.slice(0, grow ? undefined : -1)];
}

export function resolveSnakeStep(snake, direction, grow = false, size = GRID_SIZE) {
  if (!Array.isArray(snake) || snake.length === 0 || !snake[0] || !direction || !Number.isInteger(direction.x) || !Number.isInteger(direction.z) || Math.abs(direction.x) + Math.abs(direction.z) !== 1) {
    return { status: "invalid", nextHead: null, snake: [] };
  }
  const nextHead = nextHeadPosition(snake[0], direction);
  if (!isInsideGrid(nextHead, size)) return { status: "wall", nextHead, snake };
  if (hitsSnake(nextHead, snake, grow)) return { status: "self", nextHead, snake };
  return { status: "moved", nextHead, snake: applySnakeStep(snake, nextHead, grow) };
}

export function isCorrectAnswer(question, choice) {
  if (!question) return false;
  if (Number.isFinite(question.answer)) return Number(choice) === question.answer;
  return typeof question.answer === "string" &&
    typeof choice === "string" &&
    choice.trim() === question.answer.trim();
}

export function resolveAnswerOutcome(question, choice, score = 0, stepDelay = 0.22) {
  const safeScore = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
  const safeDelay = Number.isFinite(stepDelay) && stepDelay > 0 ? stepDelay : 0.22;
  const correct = isCorrectAnswer(question, choice);
  return {
    correct,
    score: correct ? safeScore + 10 : safeScore,
    stepDelay: correct ? Math.max(0.12, safeDelay - 0.004) : safeDelay,
    grow: correct,
    advanceQuestion: correct,
  };
}


export function getAvailableAppleCells(snake, size = GRID_SIZE, margin = 1) {
  if (!Number.isInteger(size) || size < 1 || !Number.isInteger(margin) || margin < 0 || margin * 2 >= size) return [];
  const occupied = new Set(
    (Array.isArray(snake) ? snake : [])
      .filter((position) => position && Number.isInteger(position.x) && Number.isInteger(position.z))
      .map((position) => `${position.x},${position.z}`),
  );
  const cells = [];
  for (let x = margin; x < size - margin; x++) {
    for (let z = margin; z < size - margin; z++) {
      if (!occupied.has(`${x},${z}`)) cells.push({ x, z });
    }
  }
  return cells;
}

export function getBestScore(storageValue) {
  const score = Number(storageValue);
  return Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
}

export function captureWebGLRecoveryState(state = {}) {
  return {
    wasRunning: Boolean(state.running && !state.paused && !state.quizOpen && !state.ended),
    wasPaused: Boolean(state.paused),
  };
}

export function restoreWebGLRecoveryState(snapshot, state = {}) {
  if (state.ended) return { running: false, paused: false };
  const wasPaused = Boolean(snapshot && snapshot.wasPaused);
  return {
    running: Boolean(snapshot && snapshot.wasRunning && !wasPaused && !state.quizOpen),
    paused: wasPaused,
  };
}
