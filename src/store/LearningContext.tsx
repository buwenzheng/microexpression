import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  FlashAttemptRecord,
  LearningProgressState,
  SelfCheckEntry,
} from '../types/microexpression';
import {
  addSelfCheckEntry,
  loadLearningState,
  saveLearningState,
} from '../store/learningStore';

interface LearningContextValue {
  state: LearningProgressState;
  toggleChapterDone: (chapterId: string) => void;
  markExerciseDone: (exerciseId: string) => void;
  recordAttempt: (attempt: FlashAttemptRecord) => void;
  saveSelfCheck: (entry: SelfCheckEntry) => void;
  deleteSelfCheck: (id: string) => void;
  resetAll: () => void;
  importStateJson: (jsonStr: string) => boolean;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearningProgressState>(() => loadLearningState());

  const update = useCallback((updater: (prev: LearningProgressState) => LearningProgressState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLearningState(next);
      return next;
    });
  }, []);

  const toggleChapterDone = useCallback(
    (chapterId: string) => {
      update((prev) => {
        const exists = prev.completedChapters.includes(chapterId);
        return {
          ...prev,
          completedChapters: exists
            ? prev.completedChapters.filter((id) => id !== chapterId)
            : [...prev.completedChapters, chapterId],
        };
      });
    },
    [update],
  );

  const markExerciseDone = useCallback(
    (exerciseId: string) => {
      update((prev) => {
        if (prev.completedExercises.includes(exerciseId)) return prev;
        return {
          ...prev,
          completedExercises: [...prev.completedExercises, exerciseId],
        };
      });
    },
    [update],
  );

  const recordAttempt = useCallback(
    (attempt: FlashAttemptRecord) => {
      update((prev) => ({
        ...prev,
        attempts: [...prev.attempts, attempt],
      }));
    },
    [update],
  );

  const saveSelfCheck = useCallback((entry: SelfCheckEntry) => {
    setState((prev) => addSelfCheckEntry(prev, entry));
  }, []);

  const deleteSelfCheck = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        selfChecks: prev.selfChecks.filter((e) => e.id !== id),
      }));
    },
    [update],
  );

  const resetAll = useCallback(() => {
    const empty: LearningProgressState = {
      completedChapters: [],
      completedExercises: [],
      attempts: [],
      selfChecks: [],
    };
    saveLearningState(empty);
    setState(empty);
  }, []);

  const importStateJson = useCallback((jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<LearningProgressState>;
      const normalized: LearningProgressState = {
        completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
        completedExercises: Array.isArray(parsed.completedExercises) ? parsed.completedExercises : [],
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        selfChecks: Array.isArray(parsed.selfChecks) ? parsed.selfChecks : [],
      };
      saveLearningState(normalized);
      setState(normalized);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <LearningContext.Provider
      value={{
        state,
        toggleChapterDone,
        markExerciseDone,
        recordAttempt,
        saveSelfCheck,
        deleteSelfCheck,
        resetAll,
        importStateJson,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
