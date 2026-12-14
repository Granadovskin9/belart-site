import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyCyoR9JcOQ_F6PhUd2ddKWy65scsc4C_a0",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "bel-art-1209f.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "bel-art-1209f",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "bel-art-1209f.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "554853234138",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:554853234138:web:52b437c34c1df1ccc4fce3",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-C2Y60F9F01",
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;

function ensureApp(): FirebaseApp | null {
  if (!app && typeof window !== "undefined" && firebaseConfig.apiKey) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

if (typeof window !== "undefined" && firebaseConfig.apiKey) {
  const firebaseApp = ensureApp();
  if (firebaseApp) {
    db = getFirestore(firebaseApp);
    auth = getAuth(firebaseApp);
    storage = getStorage(firebaseApp);
  }
}

export function getFirebaseDb(): Firestore | null {
  if (!db) {
    const firebaseApp = ensureApp();
    if (firebaseApp) db = getFirestore(firebaseApp);
  }
  return db;
}

export function getFirebaseAuth(): Auth | null {
  if (!auth) {
    const firebaseApp = ensureApp();
    if (firebaseApp) auth = getAuth(firebaseApp);
  }
  return auth;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  if (!storage) {
    const firebaseApp = ensureApp();
    if (firebaseApp) storage = getStorage(firebaseApp);
  }
  return storage;
}
