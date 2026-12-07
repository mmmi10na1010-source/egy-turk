import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  Auth
} from 'firebase/auth';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';

let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    { experimentalAutoDetectLongPolling: true },
    databaseId
  );
} catch {
  dbInstance = getFirestore(app, databaseId);
}

let authInstance: Auth | null = null;

export function getExistingAuth(): Auth | null {
  return authInstance;
}

export function getAuthInstance(): Auth | null {
  if (authInstance) return authInstance;
  if (typeof window === 'undefined') return null;
  try {
    authInstance = initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence
      ]
    });
  } catch {
    try {
      authInstance = getAuth(app);
    } catch {
      authInstance = null;
    }
  }
  return authInstance;
}

export const db = dbInstance;
