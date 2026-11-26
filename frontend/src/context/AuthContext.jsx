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
  signInWithPhoneNumber
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup'); // 'signup' or 'signin'

  const openSignUpModal = () => {
    setAuthModalMode('signup');
    setAuthModalOpen(true);
  };

  const openSignInModal = () => {
    setAuthModalMode('signin');
    setAuthModalOpen(true);
  };

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user && db) {
        // Sync user profile to Firestore
        try {
          const userRef = doc(db, 'users', user.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              displayName: user.displayName || 'Guest Diner',
              email: user.email || '',
              phoneNumber: user.phoneNumber || '',
              photoURL: user.photoURL || '',
              createdAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.warn('Firestore user sync notice:', err.message);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 1. Email & Password Sign-in
  const loginWithEmail = async (email, password) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    return await signInWithEmailAndPassword(auth, email, password);
  };

  // 2. Email & Password Sign-up
  const registerWithEmail = async (email, password, displayName) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(result.user, { displayName });
    }
    return result;
  };

  // 3. Google Sign-In (Popup)
  const loginWithGoogle = async () => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return await signInWithPopup(auth, provider);
  };

  // 4. Phone Authentication (SMS OTP)
  const initRecaptchaVerifier = (elementId = 'recaptcha-container') => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    // Clear previous verifier if exists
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
    return await confirmationResult.confirm(verificationCode);
  };

  // 5. Sign Out
  const logout = async () => {
    if (!auth) return;
    return await signOut(auth);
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
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
