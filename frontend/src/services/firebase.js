// Firebase Web Client Initialization
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAPT2MsGdQMZn8xBqQsA96M7MoP1bXmJGg",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "menu-list-dmdigitallabsdemo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "menu-list-dmdigitallabsdemo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "menu-list-dmdigitallabsdemo.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "568534550403",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:568534550403:web:0ea4fdf2eb6f0298f6d8b6",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-X7PG0G4BE9"
};

let app = null;
let db = null;
let auth = null;
let analytics = null;

try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
  auth = getAuth(app);

  // Guarantee persistent authentication across browser refreshes and tabs
  if (typeof window !== 'undefined' && auth) {
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn('Firebase persistence warning:', err);
    });
  }

  // Initialize Analytics if supported in the current environment
  if (typeof window !== 'undefined') {
    isSupported().then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    }).catch(() => {});
  }
} catch (error) {
  console.warn('Firebase initialization notice:', error);
}

export { app, db, auth, analytics };
