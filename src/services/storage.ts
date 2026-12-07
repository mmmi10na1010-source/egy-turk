import { MediaItem, AdSettings } from '../types';
import { INITIAL_MEDIA_ITEMS } from '../data/mockData';
import { db, getAuthInstance, getExistingAuth } from './firebase';
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  increment,
  onSnapshot
} from 'firebase/firestore';

export const EGYTURK_MEDIA_STORAGE_KEY = 'egyturk_media_catalog_v7';
const MY_LIST_STORAGE_KEY = 'egyturk_user_watchlist';
const ADMIN_AUTH_KEY = 'egyturk_admin_session';
const ADS_STORAGE_KEY = 'egyturk_ad_settings';

const OWNER_EMAIL = 'minamina7320006@gmail.com';

// SHA-256 digests so no plaintext admin credentials are stored in client bundles
const ALLOWED_ADMIN_USER_HASHES = new Set([
  'fc41840f1a3187dcc9e8c20cad3a030a5344e0bc7fef03bdfaad7958fe85bed4', // egyturk
  '971b689d02ff82850be64b9bb24653f4389835096654199c62780421b60ee882', // egy turk
  'f553c4cbcb82cb85d9276e6656cf567f1280c7b40325d9a15d3cb3a90e26b4a1'  // admin egyturk
]);
const ADMIN_PASSWORD_SHA256 = 'b32604597b5c6ec41378b52f78e8ac62e346423541c07184550ebd7ca1486b93';

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return '';
}

const EGYTURK_MEDIA_COLLECTION = 'egyturk_media_items';
const EGYTURK_SETTINGS_COLLECTION = 'egyturk_site_settings';
const EGYTURK_CATALOG_META_DOC = 'catalog_meta';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

function logFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = getExistingAuth()?.currentUser || null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: currentUser?.uid || null,
      email: currentUser?.email || null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId || null,
      providerInfo:
        currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

let isInitializingCloud = false;
let initPromise: Promise<MediaItem[]> | null = null;

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, EGYTURK_SETTINGS_COLLECTION, EGYTURK_CATALOG_META_DOC));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore client is offline. Please check your Firebase configuration.');
    }
  }
}

export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data
      .filter(item => item !== undefined)
      .map(item => (typeof item === 'object' && item !== null ? sanitizeForFirestore(item) : item)) as any;
  }
  if (typeof data === 'object') {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value === undefined) continue;
      if (value !== null && typeof value === 'object') {
        result[key] = sanitizeForFirestore(value);
      } else {
        result[key] = value;
      }
    }
    return result as T;
  }
  return data;
}

async function markCatalogSeeded(): Promise<void> {
  try {
    await setDoc(
      doc(db, EGYTURK_SETTINGS_COLLECTION, EGYTURK_CATALOG_META_DOC),
      { seeded: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, `${EGYTURK_SETTINGS_COLLECTION}/${EGYTURK_CATALOG_META_DOC}`);
  }
}

export async function saveSingleMediaItemToCloud(item: MediaItem): Promise<void> {
  if (!item || !item.id) {
    throw new Error('العمل المطلوب حفظه غير صالح أو يفتقد لمعرف ID.');
  }

  const nowIso = new Date().toISOString();
  const normalizedItem: MediaItem = {
    ...item,
    createdAt: item.createdAt || nowIso,
    updatedAt: nowIso
  };

  const cleanItem = sanitizeForFirestore(normalizedItem);
  const path = `${EGYTURK_MEDIA_COLLECTION}/${item.id}`;
  const docRef = doc(db, EGYTURK_MEDIA_COLLECTION, item.id);

  try {
    await setDoc(docRef, cleanItem);
    await markCatalogSeeded();
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }

  try {
    const current = getStoredMediaItems();
    const idx = current.findIndex(i => i.id === item.id);
    let updated: MediaItem[];
    if (idx >= 0) {
      updated = [...current];
      updated[idx] = cleanItem;
    } else {
      updated = [cleanItem, ...current];
    }
    localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Local storage cache update warning:', err);
  }
}

export async function deleteMediaItemFromCloud(itemId: string): Promise<void> {
  if (!itemId) {
    throw new Error('معرف العمل غير صالح.');
  }

  const path = `${EGYTURK_MEDIA_COLLECTION}/${itemId}`;
  const docRef = doc(db, EGYTURK_MEDIA_COLLECTION, itemId);

  try {
    await markCatalogSeeded();
    await deleteDoc(docRef);
  } catch (err) {
    logFirestoreError(err, OperationType.DELETE, path);
    throw err;
  }

  try {
    const current = getStoredMediaItems();
    const updated = current.filter(i => i.id !== itemId);
    localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Local storage cache delete warning:', err);
  }
}

function normalizeMediaItem(data: any): MediaItem | null {
  if (!data || !data.id || !data.title) return null;
  return {
    ...data,
    genres: Array.isArray(data.genres) && data.genres.length > 0 ? data.genres : ['دراما تركية'],
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    servers: Array.isArray(data.servers) ? data.servers : [],
    seasons: Array.isArray(data.seasons) ? data.seasons : [],
    views: typeof data.views === 'number' ? data.views : 0,
    rating: typeof data.rating === 'number' ? data.rating : 8.5,
    releaseYear: typeof data.releaseYear === 'number' ? data.releaseYear : 2025,
    categoryId: data.categoryId || 'turkish_drama',
    type: data.type === 'series' ? 'series' : 'movie'
  };
}

function sortMediaItems(items: MediaItem[]): MediaItem[] {
  return [...items].sort((a, b) => {
    const dateA = (a.updatedAt || a.createdAt) ? new Date(a.updatedAt || a.createdAt).getTime() : 0;
    const dateB = (b.updatedAt || b.createdAt) ? new Date(b.updatedAt || b.createdAt).getTime() : 0;
    return dateB - dateA;
  });
}

export async function fetchGlobalMediaCatalog(): Promise<MediaItem[]> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    isInitializingCloud = true;
    try {
      const colRef = collection(db, EGYTURK_MEDIA_COLLECTION);
      let snapshot;
      try {
        snapshot = await getDocsFromServer(colRef);
      } catch {
        snapshot = await getDocs(colRef);
      }

      if (!snapshot.empty) {
        const items: MediaItem[] = [];
        snapshot.forEach(docSnap => {
          const item = normalizeMediaItem({ id: docSnap.id, ...docSnap.data() });
          if (item) {
            items.push(item);
          }
        });
        const sorted = sortMediaItems(items);
        localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(sorted));
        await markCatalogSeeded();
        return sorted;
      }

      let alreadySeeded = false;
      try {
        const metaRef = doc(db, EGYTURK_SETTINGS_COLLECTION, EGYTURK_CATALOG_META_DOC);
        let metaSnap;
        try {
          metaSnap = await getDocFromServer(metaRef);
        } catch {
          metaSnap = await getDoc(metaRef);
        }
        alreadySeeded = metaSnap.exists() && Boolean(metaSnap.data()?.seeded);
      } catch (metaErr) {
        logFirestoreError(metaErr, OperationType.GET, `${EGYTURK_SETTINGS_COLLECTION}/${EGYTURK_CATALOG_META_DOC}`);
      }

      if (alreadySeeded) {
        localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify([]));
        return [];
      }

      for (const item of INITIAL_MEDIA_ITEMS) {
        if (item && item.id) {
          const clean = sanitizeForFirestore(item);
          await setDoc(doc(db, EGYTURK_MEDIA_COLLECTION, item.id), clean);
        }
      }
      await markCatalogSeeded();
      localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(INITIAL_MEDIA_ITEMS));
      return INITIAL_MEDIA_ITEMS;
    } catch (err) {
      logFirestoreError(err, OperationType.LIST, EGYTURK_MEDIA_COLLECTION);
      return getStoredMediaItems();
    } finally {
      isInitializingCloud = false;
      initPromise = null;
    }
  })();

  return initPromise;
}

export const subscribeToGlobalMediaCatalog = (
  onUpdate: (items: MediaItem[]) => void,
  onStatusChange?: (status: 'connected' | 'connecting' | 'error', errorMsg?: string) => void
) => {
  try {
    onStatusChange?.('connecting');
    const colRef = collection(db, EGYTURK_MEDIA_COLLECTION);
    return onSnapshot(colRef, async (snapshot) => {
      onStatusChange?.('connected');
      const cloudItems: MediaItem[] = [];
      snapshot.forEach((docSnap) => {
        const item = normalizeMediaItem({ id: docSnap.id, ...docSnap.data() });
        if (item) {
          cloudItems.push(item);
        }
      });

      if (cloudItems.length === 0) {
        if (isInitializingCloud) {
          return;
        }
        try {
          const metaRef = doc(db, EGYTURK_SETTINGS_COLLECTION, EGYTURK_CATALOG_META_DOC);
          let metaSnap;
          try {
            metaSnap = await getDocFromServer(metaRef);
          } catch {
            metaSnap = await getDoc(metaRef);
          }
          const alreadySeeded = metaSnap.exists() && Boolean(metaSnap.data()?.seeded);
          if (!alreadySeeded) {
            return;
          }
        } catch {
          return;
        }
      }

      const sorted = sortMediaItems(cloudItems);
      try {
        localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(sorted));
      } catch {
        // ignore quota warnings
      }
      onUpdate(sorted);
    }, (error) => {
      logFirestoreError(error, OperationType.LIST, EGYTURK_MEDIA_COLLECTION);
      onStatusChange?.('error', error.message);
    });
  } catch (err: any) {
    logFirestoreError(err, OperationType.LIST, EGYTURK_MEDIA_COLLECTION);
    onStatusChange?.('error', err?.message);
    return () => {};
  }
};

export const seedCloudCatalogWithDefaults = async () => {
  try {
    const existingSnap = await getDocs(collection(db, EGYTURK_MEDIA_COLLECTION));
    const defaultIds = new Set(INITIAL_MEDIA_ITEMS.map(i => i.id));
    for (const docSnap of existingSnap.docs) {
      if (!defaultIds.has(docSnap.id)) {
        await deleteDoc(doc(db, EGYTURK_MEDIA_COLLECTION, docSnap.id));
      }
    }
    for (const item of INITIAL_MEDIA_ITEMS) {
      if (item && item.id) {
        const clean = sanitizeForFirestore(item);
        await setDoc(doc(db, EGYTURK_MEDIA_COLLECTION, item.id), clean);
      }
    }
    await markCatalogSeeded();
  } catch (e) {
    logFirestoreError(e, OperationType.WRITE, EGYTURK_MEDIA_COLLECTION);
    throw e;
  }
};

export const getStoredMediaItems = (): MediaItem[] => {
  try {
    const raw = localStorage.getItem(EGYTURK_MEDIA_STORAGE_KEY);
    if (raw === null) {
      return INITIAL_MEDIA_ITEMS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_MEDIA_ITEMS;
  } catch {
    return INITIAL_MEDIA_ITEMS;
  }
};

export const saveMediaItems = async (items: MediaItem[]): Promise<void> => {
  try {
    localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(items));

    const existingSnap = await getDocs(collection(db, EGYTURK_MEDIA_COLLECTION));
    const nextIds = new Set(items.map(i => i.id));

    for (const docSnap of existingSnap.docs) {
      if (!nextIds.has(docSnap.id)) {
        await deleteDoc(doc(db, EGYTURK_MEDIA_COLLECTION, docSnap.id));
      }
    }

    for (const item of items) {
      if (item && item.id) {
        const clean = sanitizeForFirestore(item);
        await setDoc(doc(db, EGYTURK_MEDIA_COLLECTION, item.id), clean);
      }
    }
    await markCatalogSeeded();
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, EGYTURK_MEDIA_COLLECTION);
    throw err;
  }
};

export const recordMediaView = (mediaId: string): MediaItem[] => {
  const current = getStoredMediaItems();
  const updated = current.map(item => {
    if (item.id === mediaId) {
      const newViews = (item.views || 0) + 1;
      const updatedItem = { ...item, views: newViews };
      updateDoc(doc(db, EGYTURK_MEDIA_COLLECTION, mediaId), { views: increment(1) }).catch(() => {});
      return updatedItem;
    }
    return item;
  });
  try {
    localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
};

export const incrementMediaViews = recordMediaView;

export const resetMediaCatalogToDefault = async (): Promise<MediaItem[]> => {
  localStorage.setItem(EGYTURK_MEDIA_STORAGE_KEY, JSON.stringify(INITIAL_MEDIA_ITEMS));
  await seedCloudCatalogWithDefaults();
  return INITIAL_MEDIA_ITEMS;
};

export const getMyListIds = (): string[] => {
  try {
    const raw = localStorage.getItem(MY_LIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const toggleMyList = (id: string): string[] => {
  const current = getMyListIds();
  const exists = current.includes(id);
  const updated = exists ? current.filter(x => x !== id) : [...current, id];
  try {
    localStorage.setItem(MY_LIST_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving watchlist:', err);
  }
  return updated;
};

export const isInMyList = (id: string): boolean => {
  return getMyListIds().includes(id);
};

export const isAdminLoggedIn = (): boolean => {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    if (getExistingAuth()?.currentUser?.email?.toLowerCase() === OWNER_EMAIL) {
      return true;
    }
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
};

export const verifyAdminLogin = async (user: string, pass: string): Promise<boolean> => {
  const cleanUser = user.trim().toLowerCase();
  const [userHash, passHash] = await Promise.all([
    sha256Hex(cleanUser),
    sha256Hex(pass)
  ]);

  const matchesUser = ALLOWED_ADMIN_USER_HASHES.has(userHash);
  const matchesPass = passHash === ADMIN_PASSWORD_SHA256;

  if (matchesUser && matchesPass) {
    try {
      sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
    return true;
  }
  return false;
};

export const signInAdminWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
  try {
    const authInstance = getAuthInstance();
    if (!authInstance) {
      return {
        ok: false,
        error: 'تعذر تهيئة خدمة تسجيل الدخول عبر جوجل. يمكنك استخدام اسم المستخدم وكلمة المرور.'
      };
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(authInstance, provider, browserPopupRedirectResolver);
    const email = cred.user?.email?.toLowerCase() || '';

    if (email !== OWNER_EMAIL) {
      await signOut(authInstance).catch(() => {});
      return {
        ok: false,
        error: 'هذا الحساب غير مصرح له بالدخول إلى لوحة الإدارة.'
      };
    }

    try {
      sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
    return { ok: true };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return {
        ok: false,
        error: `يجب إضافة الدومين (${host}) في Firebase Authentication -> Authorized domains أولاً، أو الدخول بالاسم وكلمة المرور.`
      };
    }
    if (code === 'auth/popup-closed-by-user') {
      return { ok: false, error: 'تم إلغاء نافذة تسجيل الدخول.' };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        error: 'تم حظر النافذة المنبثقة من المتصفح. اسمح بالنوافذ المنبثقة أو استخدم اسم المستخدم وكلمة المرور.'
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        error: 'تعذر الاتصال بخدمة جوجل حالياً (تحقق من الشبكة أو افتح الموقع خارج الإطار). يمكنك الدخول باستخدام اسم المستخدم وكلمة المرور أعلاه.'
      };
    }
    return {
      ok: false,
      error: 'تعذر تسجيل الدخول عبر جوجل حالياً. يمكنك استخدام اسم المستخدم وكلمة المرور.'
    };
  }
};

export const logoutAdmin = (): void => {
  try {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    localStorage.removeItem(ADMIN_AUTH_KEY);
    const authInstance = getExistingAuth();
    if (authInstance) {
      signOut(authInstance).catch(() => {});
    }
  } catch {
    // ignore
  }
};

export const DEFAULT_AD_SETTINGS: AdSettings = {
  isEnabled: true,
  headerScript: '',
  playerBannerHtml: '',
  homeBannerHtml: '',
  episodesBannerHtml: '',
  smartlinkUrl: 'https://directyp.org/4/d31be90179f3df70157b4a3f55ac2970'
};

export const getStoredAdSettings = (): AdSettings => {
  try {
    const raw = localStorage.getItem(ADS_STORAGE_KEY);
    if (!raw) return DEFAULT_AD_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      isEnabled: parsed?.isEnabled !== undefined ? Boolean(parsed.isEnabled) : true,
      headerScript: String((parsed && parsed.headerScript) || ''),
      playerBannerHtml: String((parsed && parsed.playerBannerHtml) || ''),
      homeBannerHtml: String((parsed && parsed.homeBannerHtml) || ''),
      episodesBannerHtml: String((parsed && parsed.episodesBannerHtml) || ''),
      smartlinkUrl: String((parsed && parsed.smartlinkUrl) || DEFAULT_AD_SETTINGS.smartlinkUrl)
    };
  } catch {
    return DEFAULT_AD_SETTINGS;
  }
};

export const subscribeToAdSettings = (onUpdate: (settings: AdSettings) => void) => {
  try {
    const docRef = doc(db, EGYTURK_SETTINGS_COLLECTION, 'ads');
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as AdSettings;
        const formatted: AdSettings = {
          isEnabled: Boolean(data?.isEnabled),
          headerScript: String(data?.headerScript || ''),
          playerBannerHtml: String(data?.playerBannerHtml || ''),
          homeBannerHtml: String(data?.homeBannerHtml || ''),
          episodesBannerHtml: String(data?.episodesBannerHtml || ''),
          smartlinkUrl: String(data?.smartlinkUrl || DEFAULT_AD_SETTINGS.smartlinkUrl)
        };
        localStorage.setItem(ADS_STORAGE_KEY, JSON.stringify(formatted));
        onUpdate(formatted);
      }
    }, (err) => {
      logFirestoreError(err, OperationType.GET, `${EGYTURK_SETTINGS_COLLECTION}/ads`);
    });
  } catch {
    return () => {};
  }
};

export const saveAdSettings = async (settings: AdSettings): Promise<void> => {
  try {
    const clean = sanitizeForFirestore(settings);
    localStorage.setItem(ADS_STORAGE_KEY, JSON.stringify(clean));
    await setDoc(doc(db, EGYTURK_SETTINGS_COLLECTION, 'ads'), clean, { merge: true });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, `${EGYTURK_SETTINGS_COLLECTION}/ads`);
    throw err;
  }
};
