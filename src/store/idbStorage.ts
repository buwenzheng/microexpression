import type { LearningProgressState } from '../types/microexpression';
import {
  clearLegacyLocalStorageState,
  DEFAULT_LEARNING_STATE,
  hasLegacyLocalStorageState,
  isQuotaError,
  loadLearningState,
  mergeLearningStates,
  normalizeLearningState,
  saveLearningState,
  type LocalSaveResult,
} from './learningStore';

function hasAnyUserData(state: LearningProgressState): boolean {
  return (
    state.completedChapters.length > 0 ||
    state.completedExercises.length > 0 ||
    state.attempts.length > 0 ||
    state.selfChecks.length > 0 ||
    state.notes.length > 0
  );
}

export type StorageBackend = 'indexeddb' | 'localstorage';

export interface HydrateStorageResult {
  state: LearningProgressState;
  backend: StorageBackend;
  migratedFromLegacy: boolean;
  error?: string;
}

export interface BrowserQuotaEstimate {
  usageBytes?: number;
  quotaBytes?: number;
}

const DB_NAME = 'microexpression_learning_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const RECORD_KEY = 'primary';

export function isIndexedDbSupported(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('无法打开 IndexedDB 数据库'));
    req.onblocked = () => reject(new Error('IndexedDB 连接被其它标签页阻塞'));
  });
}

export async function readStateFromIndexedDb(): Promise<LearningProgressState | null> {
  if (!isIndexedDbSupported()) return null;
  const db = await openDatabase();
  try {
    return await new Promise<LearningProgressState | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => {
        if (req.result === undefined || req.result === null) {
          resolve(null);
        } else {
          resolve(normalizeLearningState(req.result as Partial<LearningProgressState>));
        }
      };
      req.onerror = () => reject(req.error ?? new Error('读取 IndexedDB 失败'));
    });
  } finally {
    db.close();
  }
}

export async function writeStateToIndexedDb(state: LearningProgressState): Promise<void> {
  if (!isIndexedDbSupported()) {
    throw new Error('当前环境不支持 IndexedDB');
  }
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('写入 IndexedDB 失败'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB 写入事务已中止'));
    });
  } finally {
    db.close();
  }
}

/**
 * Hydrates state from IndexedDB on startup. If IndexedDB is empty while legacy
 * localStorage has data, migrates that data into IndexedDB and frees localStorage quota.
 * Falls back gracefully to localStorage when IndexedDB is unavailable or blocked.
 */
export async function hydrateAndMigrateStorage(): Promise<HydrateStorageResult> {
  const legacyExists = hasLegacyLocalStorageState();
  const legacyState = legacyExists ? loadLearningState() : { ...DEFAULT_LEARNING_STATE };

  if (!isIndexedDbSupported()) {
    return {
      state: legacyState,
      backend: 'localstorage',
      migratedFromLegacy: false,
    };
  }

  try {
    const idbState = await readStateFromIndexedDb();
    if (idbState !== null) {
      if (legacyExists) {
        if (hasAnyUserData(legacyState)) {
          // Safely merge any unmigrated legacy records into IndexedDB before clearing localStorage
          const merged = mergeLearningStates(legacyState, idbState);
          await writeStateToIndexedDb(merged);
          clearLegacyLocalStorageState();
          return {
            state: merged,
            backend: 'indexeddb',
            migratedFromLegacy: true,
          };
        }
        clearLegacyLocalStorageState();
      }
      return {
        state: idbState,
        backend: 'indexeddb',
        migratedFromLegacy: false,
      };
    }

    if (legacyExists) {
      await writeStateToIndexedDb(legacyState);
      clearLegacyLocalStorageState();
      return {
        state: legacyState,
        backend: 'indexeddb',
        migratedFromLegacy: hasAnyUserData(legacyState),
      };
    }

    return {
      state: { ...DEFAULT_LEARNING_STATE },
      backend: 'indexeddb',
      migratedFromLegacy: false,
    };
  } catch {
    return {
      state: legacyState,
      backend: 'localstorage',
      migratedFromLegacy: false,
    };
  }
}

export async function persistLearningState(
  state: LearningProgressState,
  backend: StorageBackend,
): Promise<LocalSaveResult> {
  const bytes = new TextEncoder().encode(JSON.stringify(state)).length;
  if (backend === 'indexeddb') {
    try {
      await writeStateToIndexedDb(state);
      return { ok: true, bytes, quotaExceeded: false };
    } catch (err) {
      const quotaExceeded = isQuotaError(err);
      const error = quotaExceeded
        ? '浏览器 IndexedDB 磁盘配额不足，最新记录未能写入！请清理旧自检照片或导出 JSON / Obsidian 备份。'
        : err instanceof Error
          ? `IndexedDB 写入失败：${err.message}`
          : 'IndexedDB 写入失败，请导出 JSON / Obsidian 备份以防数据丢失。';
      return { ok: false, bytes, quotaExceeded, error };
    }
  }
  return saveLearningState(state);
}

export async function queryBrowserStorageQuota(): Promise<BrowserQuotaEstimate> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usageBytes: typeof est.usage === 'number' ? est.usage : undefined,
        quotaBytes: typeof est.quota === 'number' ? est.quota : undefined,
      };
    }
  } catch {
    // Ignore unsupported or restricted storage.estimate()
  }
  return {};
}
