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

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const savedDemo = localStorage.getItem('digital_menu_demo_user');
    if (savedDemo) {
      try {
        setCurrentUser(JSON.parse(savedDemo));
      } catch (_) {}
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        localStorage.removeItem('digital_menu_demo_user');
        await syncUserProfile(user);
      } else if (!savedDemo) {
        setCurrentUser(null);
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
    return await signInWithEmailAndPassword(auth, email, password);
  };

  // 2. Email & Password Sign-up
  const registerWithEmail = async (email, password, displayName) => {
    if (!auth) throw new Error('Firebase Auth is not initialized');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(result.user, { displayName });
    }
    // Optionally trigger email verification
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
    if (!confirmationResult) throw new Error('No active verification session found. Please request a new OTP.');
    const result = await confirmationResult.confirm(verificationCode);
    if (result && result.user) {
      setCurrentUser(result.user);
      localStorage.removeItem('digital_menu_demo_user');
      await syncUserProfile(result.user, { authProvider: 'phone' });
    }
    return result;
  };

  // 5. Demo / Mock Login Fallback (For instant testing when Firebase Auth methods are unconfigured)
  const loginAsDemoUser = (name = 'Rahul Sharma (Demo)', email = 'rahul.demo@gourmetfeast.com') => {
    const demoUser = {
      uid: 'demo_user_' + Date.now(),
      displayName: name,
      email: email,
      phoneNumber: '+919498501925',
      photoURL: ''
    };
    localStorage.setItem('digital_menu_demo_user', JSON.stringify(demoUser));
    setCurrentUser(demoUser);
    return demoUser;
  };

  // 6. Sign Out
  const logout = async () => {
    localStorage.removeItem('digital_menu_demo_user');
    setCurrentUser(null);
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
