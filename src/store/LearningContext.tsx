import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import type {
  FlashAttemptRecord,
  LearningProgressState,
  SelfCheckEntry,
  StudyNote,
} from '../types/microexpression';
import {
  addSelfCheckEntry,
  DEFAULT_LEARNING_STATE,
  estimateStateStorageBreakdown,
  loadLearningState,
  mergeLearningStates,
  normalizeLearningState,
  removeStudyNote,
  upsertStudyNote,
  type StateStorageBreakdown,
} from './learningStore';
import {
  hydrateAndMigrateStorage,
  isIndexedDbSupported,
  persistLearningState,
  queryBrowserStorageQuota,
  type BrowserQuotaEstimate,
  type StorageBackend,
} from './idbStorage';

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
  storageBackend: StorageBackend;
  storageReady: boolean;
  migratedFromLegacy: boolean;
  storageError: string | null;
  clearStorageError: () => void;
  storageBreakdown: StateStorageBreakdown;
  browserQuota: BrowserQuotaEstimate;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearningProgressState>(() => loadLearningState());
  const [persistSeq, setPersistSeq] = useState(0);
  const [noteDrawerOpen, setNoteDrawerOpen] = useState(false);
  const [notePrefill, setNotePrefill] = useState<NoteDraftPrefill | null>(null);

  const [storageBackend, setStorageBackend] = useState<StorageBackend>(() =>
    isIndexedDbSupported() ? 'indexeddb' : 'localstorage',
  );
  const [storageReady, setStorageReady] = useState(false);
  const [migratedFromLegacy, setMigratedFromLegacy] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [browserQuota, setBrowserQuota] = useState<BrowserQuotaEstimate>({});

  const backendRef = useRef<StorageBackend>(storageBackend);
  const mutatedBeforeHydrationRef = useRef(false);
  const resetBeforeHydrationRef = useRef(false);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    const hydrationTask = (async () => {
      const result = await hydrateAndMigrateStorage();
      if (!active) return;

      backendRef.current = result.backend;
      setStorageBackend(result.backend);
      setMigratedFromLegacy(result.migratedFromLegacy);

      if (!resetBeforeHydrationRef.current) {
        if (!mutatedBeforeHydrationRef.current) {
          setState(result.state);
        } else {
          setState((current) => mergeLearningStates(result.state, current));
          setPersistSeq((s) => s + 1);
        }
      }
      setStorageReady(true);
      const quota = await queryBrowserStorageQuota();
      if (active) setBrowserQuota(quota);
    })();

    writeQueueRef.current = hydrationTask;
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (persistSeq === 0) return;
    const snapshot = state;
    let active = true;

    writeQueueRef.current = writeQueueRef.current.then(async () => {
      const res = await persistLearningState(snapshot, backendRef.current);
      if (!active) return;
      if (!res.ok) {
        setStorageError(res.error ?? '本地学习数据保存失败，请及时导出备份。');
      } else {
        setStorageError(null);
      }
      const quota = await queryBrowserStorageQuota();
      if (active) setBrowserQuota(quota);
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistSeq]);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const openNoteDrawer = useCallback((prefill?: NoteDraftPrefill) => {
    setNotePrefill(prefill ?? null);
    setNoteDrawerOpen(true);
  }, []);

  const closeNoteDrawer = useCallback(() => {
    setNoteDrawerOpen(false);
  }, []);

  const update = useCallback((updater: (prev: LearningProgressState) => LearningProgressState) => {
    mutatedBeforeHydrationRef.current = true;
    setState((prev) => updater(prev));
    setPersistSeq((s) => s + 1);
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

  const saveSelfCheck = useCallback(
    (entry: SelfCheckEntry) => {
      update((prev) => addSelfCheckEntry(prev, entry));
    },
    [update],
  );

  const deleteSelfCheck = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        selfChecks: prev.selfChecks.filter((e) => e.id !== id),
      }));
    },
    [update],
  );

  const saveNote = useCallback(
    (note: StudyNote) => {
      update((prev) => upsertStudyNote(prev, note));
    },
    [update],
  );

  const deleteNote = useCallback(
    (id: string) => {
      update((prev) => removeStudyNote(prev, id));
    },
    [update],
  );

  const resetAll = useCallback(() => {
    resetBeforeHydrationRef.current = true;
    mutatedBeforeHydrationRef.current = true;
    setState({ ...DEFAULT_LEARNING_STATE });
    setPersistSeq((s) => s + 1);
  }, []);

  const importStateJson = useCallback((jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<LearningProgressState>;
      const normalized = normalizeLearningState(parsed);
      resetBeforeHydrationRef.current = true;
      mutatedBeforeHydrationRef.current = true;
      setState(normalized);
      setPersistSeq((s) => s + 1);
      return true;
    } catch {
      return false;
    }
  }, []);

  const storageBreakdown = useMemo(() => estimateStateStorageBreakdown(state), [state]);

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
        storageBackend,
        storageReady,
        migratedFromLegacy,
        storageError,
        clearStorageError,
        storageBreakdown,
        browserQuota,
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
