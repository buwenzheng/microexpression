import type {
  EmotionId,
  FlashAttemptRecord,
  LearningProgressState,
  SelfCheckEntry,
  StudyNote,
} from '../types/microexpression';
import { BASIC_EMOTIONS } from '../data/emotions';

export const LEGACY_STORAGE_KEY = 'microexpression_learning_v1';

export const DEFAULT_LEARNING_STATE: LearningProgressState = {
  completedChapters: [],
  completedExercises: [],
  attempts: [],
  selfChecks: [],
  notes: [],
};

export interface LocalSaveResult {
  ok: boolean;
  bytes: number;
  quotaExceeded: boolean;
  error?: string;
}

export interface StateStorageBreakdown {
  totalBytes: number;
  notesBytes: number;
  selfChecksBytes: number;
  attemptsBytes: number;
}

function measureUtf8Bytes(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length * 2;
}

export function normalizeLearningState(
  parsed: Partial<LearningProgressState> | null | undefined,
): LearningProgressState {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_LEARNING_STATE };
  }
  return {
    completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
    completedExercises: Array.isArray(parsed.completedExercises) ? parsed.completedExercises : [],
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    selfChecks: Array.isArray(parsed.selfChecks) ? parsed.selfChecks : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
  };
}

export function hasLegacyLocalStorageState(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(LEGACY_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function clearLegacyLocalStorageState(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted modes
  }
}

export function loadLearningState(): LearningProgressState {
  try {
    if (typeof localStorage === 'undefined') return DEFAULT_LEARNING_STATE;
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_LEARNING_STATE;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return normalizeLearningState(parsed);
  } catch {
    return DEFAULT_LEARNING_STATE;
  }
}

export function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; code?: number };
  return (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014
  );
}

export function saveLearningState(state: LearningProgressState): LocalSaveResult {
  const payload = JSON.stringify(state);
  const bytes = measureUtf8Bytes(payload);
  try {
    if (typeof localStorage === 'undefined') {
      return { ok: false, bytes, quotaExceeded: false, error: '当前运行环境不支持 localStorage' };
    }
    localStorage.setItem(LEGACY_STORAGE_KEY, payload);
    return { ok: true, bytes, quotaExceeded: false };
  } catch (err) {
    const quotaExceeded = isQuotaError(err);
    const error = quotaExceeded
      ? '浏览器 localStorage 容量已满（通常上限 5 MB），新内容未能写入本地磁盘。请删除部分旧自检照片或导出备份！'
      : err instanceof Error
        ? `本地存储写入失败：${err.message}`
        : '本地存储写入失败，当前浏览器可能禁用了站点存储。';
    return { ok: false, bytes, quotaExceeded, error };
  }
}

export function estimateStateStorageBreakdown(state: LearningProgressState): StateStorageBreakdown {
  return {
    totalBytes: measureUtf8Bytes(JSON.stringify(state)),
    notesBytes: measureUtf8Bytes(JSON.stringify(state.notes)),
    selfChecksBytes: measureUtf8Bytes(JSON.stringify(state.selfChecks)),
    attemptsBytes: measureUtf8Bytes(JSON.stringify(state.attempts)),
  };
}

export function mergeLearningStates(
  base: LearningProgressState,
  incoming: LearningProgressState,
): LearningProgressState {
  const mergeIds = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
  const mergeById = <T extends { id: string }>(newer: T[], older: T[]): T[] => {
    const seen = new Set(newer.map((item) => item.id));
    return [...newer, ...older.filter((item) => !seen.has(item.id))];
  };
  return {
    completedChapters: mergeIds(base.completedChapters, incoming.completedChapters),
    completedExercises: mergeIds(base.completedExercises, incoming.completedExercises),
    attempts: mergeById(incoming.attempts, base.attempts),
    selfChecks: mergeById(incoming.selfChecks, base.selfChecks),
    notes: mergeById(incoming.notes, base.notes),
  };
}

export function evaluateAnswer(
  guess: EmotionId,
  expected: EmotionId,
  accepted?: EmotionId[],
): boolean {
  if (guess === expected) return true;
  if (accepted && accepted.includes(guess)) return true;
  return false;
}

export interface AccuracySummary {
  total: number;
  firstCorrect: number;
  firstRate: number;
  secondTotal: number;
  secondCorrect: number;
  secondRate: number;
  wrongItemIds: string[];
}

export function summarizeAttempts(attempts: FlashAttemptRecord[]): AccuracySummary {
  const total = attempts.length;
  const firstCorrect = attempts.filter((a) => a.isFirstCorrect).length;
  const secondItems = attempts.filter((a) => a.secondGuess !== undefined);
  const secondCorrect = secondItems.filter((a) => a.isSecondCorrect).length;

  // Latest result per itemId determines current wrong queue
  const latestByItem = new Map<string, FlashAttemptRecord>();
  for (const a of attempts) {
    latestByItem.set(a.itemId, a);
  }
  const wrongItemIds = Array.from(latestByItem.values())
    .filter((a) => !(a.secondGuess !== undefined ? a.isSecondCorrect : a.isFirstCorrect))
    .map((a) => a.itemId);

  return {
    total,
    firstCorrect,
    firstRate: total > 0 ? Math.round((firstCorrect / total) * 100) : 0,
    secondTotal: secondItems.length,
    secondCorrect,
    secondRate: secondItems.length > 0 ? Math.round((secondCorrect / secondItems.length) * 100) : 0,
    wrongItemIds,
  };
}

export function buildConfusionMatrix(attempts: FlashAttemptRecord[]): Record<EmotionId, Record<EmotionId, number>> {
  const allIds: EmotionId[] = [...BASIC_EMOTIONS, 'neutral'];
  const matrix = {} as Record<EmotionId, Record<EmotionId, number>>;
  for (const row of allIds) {
    matrix[row] = {} as Record<EmotionId, number>;
    for (const col of allIds) {
      matrix[row][col] = 0;
    }
  }
  for (const a of attempts) {
    if (matrix[a.expected] && matrix[a.expected][a.firstGuess] !== undefined) {
      matrix[a.expected][a.firstGuess] += 1;
    }
  }
  return matrix;
}

export function addSelfCheckEntry(
  state: LearningProgressState,
  entry: SelfCheckEntry,
): LearningProgressState {
  return {
    ...state,
    selfChecks: [entry, ...state.selfChecks],
  };
}

export function upsertStudyNote(
  state: LearningProgressState,
  note: StudyNote,
): LearningProgressState {
  const exists = state.notes.some((n) => n.id === note.id);
  const nextNotes = exists
    ? state.notes.map((n) => (n.id === note.id ? note : n))
    : [note, ...state.notes];
  return {
    ...state,
    notes: nextNotes,
  };
}

export function removeStudyNote(
  state: LearningProgressState,
  noteId: string,
): LearningProgressState {
  return {
    ...state,
    notes: state.notes.filter((n) => n.id !== noteId),
  };
}
