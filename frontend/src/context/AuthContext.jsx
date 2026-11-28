import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  sendEmailVerification
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext();

const CUSTOMER_SESSION_KEY = 'digital_menu_customer_session';

export const AuthProvider = ({ children }) => {
  // Synchronously restore session from persistent storage on the very first render
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem(CUSTOMER_SESSION_KEY);
      if (stored) return JSON.parse(stored);
      const savedDemo = localStorage.getItem('digital_menu_demo_user');
      if (savedDemo) return JSON.parse(savedDemo);
    } catch (_) {}
    return null;
  });

  const [loading, setLoading] = useState(() => {
    try {
      const stored = localStorage.getItem(CUSTOMER_SESSION_KEY) || localStorage.getItem('digital_menu_demo_user');
      if (stored) return false;
    } catch (_) {}
    return true;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signin'); // 'signin' by default, or 'signup'

  const openSignUpModal = () => {
    setAuthModalMode('signup');
    setAuthModalOpen(true);
  };

  const openSignInModal = () => {
    setAuthModalMode('signin');
    setAuthModalOpen(true);
  };

  // Helper to persist session so refresh / reload never signs the user out
  const saveUserSession = (user) => {
    if (!user) {
      localStorage.removeItem(CUSTOMER_SESSION_KEY);
      localStorage.removeItem('digital_menu_demo_user');
      setCurrentUser(null);
      return;
    }

    const cleanUser = {
      uid: user.uid,
      displayName:
        user.displayName ||
        (user.phoneNumber ? `Diner (${user.phoneNumber.slice(-4)})` : user.email ? user.email.split('@')[0] : 'Valued Diner'),
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      photoURL: user.photoURL || '',
      isAnonymous: Boolean(user.isAnonymous)
    };

    try {
      localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(cleanUser));
    } catch (_) {}
    setCurrentUser(cleanUser);
  };

  useEffect(() => {
    // 1. Immediately ensure state has cached session
    try {
      const stored = localStorage.getItem(CUSTOMER_SESSION_KEY) || localStorage.getItem('digital_menu_demo_user');
      if (stored) {
        setCurrentUser(JSON.parse(stored));
        setLoading(false);
      }
    } catch (_) {}

    if (!auth) {
      setLoading(false);
      return;
    }

    // 2. Background sync with Firebase Auth
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        saveUserSession(firebaseUser);
        await syncUserProfile(firebaseUser);
      } else {
        // Only clear if no persistent customer session was saved
        const hasSession = localStorage.getItem(CUSTOMER_SESSION_KEY) || localStorage.getItem('digital_menu_demo_user');
        if (!hasSession) {
          setCurrentUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync user profile to Firestore (stores UID, verified mobile number, timestamps)
  const syncUserProfile = async (user, additionalData = {}) => {
    if (!user || !db) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      const profileData = {
        uid: user.uid,
        phoneNumber: user.phoneNumber || '',
        displayName: user.displayName || (user.phoneNumber ? `Diner (${user.phoneNumber.slice(-4)})` : 'Guest Diner'),
        email: user.email || '',
        photoURL: user.photoURL || '',
        lastLoginAt: new Date().toISOString(),
        ...additionalData
      };

      if (!snap.exists()) {
        profileData.createdAt = new Date().toISOString();
        profileData.role = 'customer';
        await setDoc(userRef, profileData);
      } else {
        await setDoc(userRef, profileData, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore user profile sync warning:', err.message);
    }
  };

  // 1. Email & Password Sign-in
  const loginWithEmail = async (email, password) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const result = await signInWithEmailAndPassword(auth, email, password);
    if (result && result.user) {
      saveUserSession(result.user);
    }
    return result;
  };

  // 2. Email & Password Sign-up
  const registerWithEmail = async (email, password, displayName) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName && result.user) {
      await updateProfile(result.user, { displayName });
    }
    if (result && result.user) {
      saveUserSession(result.user);
    }
    try {
      await sendEmailVerification(result.user);
    } catch (_) {}
    return result;
  };

  const sendUserEmailVerification = async () => {
    if (auth?.currentUser) {
      return await sendEmailVerification(auth.currentUser);
    }
  };

  // 3. Google Sign-In (Popup)
  const loginWithGoogle = async () => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    if (result && result.user) {
      saveUserSession(result.user);
    }
    return result;
  };

  // 4. Phone Authentication (SMS OTP)
  const initRecaptchaVerifier = (elementId = 'recaptcha-container') => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (_) {}
    }
    window.recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
      size: 'invisible',
      callback: () => {}
    });
    return window.recaptchaVerifier;
  };

  const sendPhoneOtp = async (phoneNumber, verifier) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    return await signInWithPhoneNumber(auth, phoneNumber, verifier);
  };

  const confirmPhoneOtp = async (confirmationResult, verificationCode) => {
    if (!confirmationResult) throw new Error('No active verification session found. Please request a new OTP.');
    const result = await confirmationResult.confirm(verificationCode);
    if (result && result.user) {
      saveUserSession(result.user);
      await syncUserProfile(result.user, { authProvider: 'phone' });
    }
    return result;
  };

  // 5. Demo / Mock Login Fallback (For instant testing when Firebase Auth methods are unconfigured)
  const loginAsDemoUser = (name = 'Rahul Sharma', email = 'rahul.demo@gourmetfeast.com', phone = '+919498501925') => {
    const demoUser = {
      uid: 'diner_' + (name ? name.toLowerCase().replace(/\s+/g, '_') : 'guest') + '_' + Date.now().toString(36),
      displayName: name,
      email: email,
      phoneNumber: phone,
      photoURL: ''
    };
    saveUserSession(demoUser);
    return demoUser;
  };

  // 6. Sign Out
  const logout = async () => {
    saveUserSession(null);
    if (auth) {
      try {
        await signOut(auth);
      } catch (_) {}
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openSignUpModal,
        openSignInModal,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        initRecaptchaVerifier,
        sendPhoneOtp,
        confirmPhoneOtp,
        loginAsDemoUser,
        sendUserEmailVerification,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
