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

  // This is a workaround for Vercel/Next.js Function bundling.
  // The service account key is expected to be a JSON string.
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
    : undefined;

  // The GOOGLE_APPLICATION_CREDENTIALS env var is automatically set by Firebase Hosting and Cloud Run.
  // It's the recommended way for server-side authentication.
  if (serviceAccount) {
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  }
  
  return admin.initializeApp({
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

if (typeof window === 'undefined') {
  // We are on the server
  db = getAdminApp().firestore() as unknown as Firestore;
} else {
  // We are on the client
  db = getFirestore(getClientApp());
}

const app = typeof window === 'undefined' ? getAdminApp() : getClientApp();

export { app, db };
