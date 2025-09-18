import { initializeApp, getApps, getApp, App } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import admin from 'firebase-admin';

// Client-side config
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: App;
let db: Firestore;
let adminDb: admin.firestore.Firestore;

if (typeof window === 'undefined') {
  // We are on the server
  if (admin.apps.length === 0) {
    const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
      ? Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf-8')
      : undefined;

    if (serviceAccountString) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccountString)),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      });
    } else {
        // In a local environment where service account key might not be set
        // we can use application default credentials if gcloud CLI is configured.
        if (process.env.NODE_ENV !== 'production') {
            try {
                admin.initializeApp({
                    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
                });
            } catch (e) {
                console.error("Firebase Admin SDK initialization failed. Ensure service account is configured or you are logged in with `gcloud auth application-default login`.", e);
            }
        }
    }
  }
  adminDb = admin.firestore();
  // We are assigning the admin `db` instance to the client `db` variable
  // because server actions will use this file. When they import `db`, they will get the admin instance.
  // This is a simplification to avoid changing all server actions to use `adminDb`.
  db = adminDb as unknown as Firestore;
} else {
  // We are on the client
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { db, adminDb };