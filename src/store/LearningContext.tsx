import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  FlashAttemptRecord,
  LearningProgressState,
  SelfCheckEntry,
  StudyNote,
} from '../types/microexpression';
import {
  addSelfCheckEntry,
  loadLearningState,
  removeStudyNote,
  saveLearningState,
  upsertStudyNote,
} from '../store/learningStore';

export interface NoteDraftPrefill {
  noteId?: string;
  title?: string;
  content?: string;
  tags?: string[];
  chapterId?: string;
  figureIds?: string[];
  contextLabel?: string;
  appendMode?: boolean;
}

interface LearningContextValue {
  state: LearningProgressState;
  toggleChapterDone: (chapterId: string) => void;
  markExerciseDone: (exerciseId: string) => void;
  recordAttempt: (attempt: FlashAttemptRecord) => void;
  saveSelfCheck: (entry: SelfCheckEntry) => void;
  deleteSelfCheck: (id: string) => void;
  saveNote: (note: StudyNote) => void;
  deleteNote: (id: string) => void;
  noteDrawerOpen: boolean;
  notePrefill: NoteDraftPrefill | null;
  openNoteDrawer: (prefill?: NoteDraftPrefill) => void;
  closeNoteDrawer: () => void;
  resetAll: () => void;
  importStateJson: (jsonStr: string) => boolean;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearningProgressState>(() => loadLearningState());
  const [noteDrawerOpen, setNoteDrawerOpen] = useState(false);
  const [notePrefill, setNotePrefill] = useState<NoteDraftPrefill | null>(null);

  const openNoteDrawer = useCallback((prefill?: NoteDraftPrefill) => {
    setNotePrefill(prefill ?? null);
    setNoteDrawerOpen(true);
  }, []);

  const closeNoteDrawer = useCallback(() => {
    setNoteDrawerOpen(false);
  }, []);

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

  const saveNote = useCallback((note: StudyNote) => {
    setState((prev) => upsertStudyNote(prev, note));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => removeStudyNote(prev, id));
  }, []);

  const resetAll = useCallback(() => {
    const empty: LearningProgressState = {
      completedChapters: [],
      completedExercises: [],
      attempts: [],
      selfChecks: [],
      notes: [],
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
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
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
        saveNote,
        deleteNote,
        noteDrawerOpen,
        notePrefill,
        openNoteDrawer,
        closeNoteDrawer,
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
