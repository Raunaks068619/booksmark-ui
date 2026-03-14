// Lightweight IndexedDB helper (no deps)
// Client-side only.

export type StoredBookmark = {
  tweet_id: string;
  content?: string | null;
  summary?: string | null;
  author_name?: string | null;
  author_username?: string | null;
  author_avatar_url?: string | null;
  url?: string | null;
  saved_at?: string | null;
  tags?: any;
};

const DB_NAME = 'booksmark';
const DB_VERSION = 1;
const STORE_BOOKMARKS = 'bookmarks';
const STORE_META = 'meta';

function openDb(): Promise<IDBDatabase> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB is only available in the browser'));
  }

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BOOKMARKS)) {
        db.createObjectStore(STORE_BOOKMARKS, { keyPath: 'tweet_id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbPutBookmarks(bookmarks: StoredBookmark[]) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_BOOKMARKS, STORE_META], 'readwrite');
    const store = tx.objectStore(STORE_BOOKMARKS);
    for (const b of bookmarks) store.put(b);
    tx.objectStore(STORE_META).put({ key: 'bookmarks_last_sync', value: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function idbGetAllBookmarks(): Promise<StoredBookmark[]> {
  const db = await openDb();
  const res = await new Promise<StoredBookmark[]>((resolve, reject) => {
    const tx = db.transaction(STORE_BOOKMARKS, 'readonly');
    const store = tx.objectStore(STORE_BOOKMARKS);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result || []) as StoredBookmark[]);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return res;
}

export async function idbGetMeta(key: string): Promise<any> {
  const db = await openDb();
  const res = await new Promise<any>((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const store = tx.objectStore(STORE_META);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result?.value);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return res;
}
