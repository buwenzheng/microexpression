import type {
  EmotionId,
  FlashAttemptRecord,
  LearningProgressState,
  SelfCheckEntry,
  StudyNote,
} from '../types/microexpression';
import { BASIC_EMOTIONS } from '../data/emotions';

const STORAGE_KEY = 'microexpression_learning_v1';

const DEFAULT_STATE: LearningProgressState = {
  completedChapters: [],
  completedExercises: [],
  attempts: [],
  selfChecks: [],
  notes: [],
};

export function loadLearningState(): LearningProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      completedExercises: Array.isArray(parsed.completedExercises) ? parsed.completedExercises : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      selfChecks: Array.isArray(parsed.selfChecks) ? parsed.selfChecks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveLearningState(state: LearningProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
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
  const next: LearningProgressState = {
    ...state,
    selfChecks: [entry, ...state.selfChecks],
  };
  saveLearningState(next);
  return next;
}

export function upsertStudyNote(
  state: LearningProgressState,
  note: StudyNote,
): LearningProgressState {
  const exists = state.notes.some((n) => n.id === note.id);
  const nextNotes = exists
    ? state.notes.map((n) => (n.id === note.id ? note : n))
    : [note, ...state.notes];
  const next: LearningProgressState = {
    ...state,
    notes: nextNotes,
  };
  saveLearningState(next);
  return next;
}

export function removeStudyNote(
  state: LearningProgressState,
  noteId: string,
): LearningProgressState {
  const next: LearningProgressState = {
    ...state,
    notes: state.notes.filter((n) => n.id !== noteId),
  };
  saveLearningState(next);
  return next;
}
