import { initializeApp, getApps, getApp, App } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import admin from 'firebase-admin';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// For Server-side
const getAdminApp = () => {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  // The service account key is expected to be a base64 encoded JSON string.
  const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf-8')
    : undefined;

  const serviceAccount = serviceAccountString
    ? JSON.parse(serviceAccountString)
    : undefined;

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });

};

// For Client-side
const getClientApp = (): App => {
    if (getApps().length) {
        return getApp();
    }
    return initializeApp(firebaseConfig);
};


let db: Firestore;
let adminDb: admin.firestore.Firestore;

if (typeof window === 'undefined') {
  // We are on the server
  const adminApp = getAdminApp();
  db = adminApp.firestore() as unknown as Firestore;
  adminDb = adminApp.firestore();
} else {
  // We are on the client
  db = getFirestore(getClientApp());
}

const app = typeof window === 'undefined' ? getAdminApp() : getClientApp();

export { app, db, adminDb };
