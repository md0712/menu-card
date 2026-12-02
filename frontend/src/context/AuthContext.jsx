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
const PHONE_NAMES_KEY = 'digital_menu_phone_names';

const normalizePhoneKey = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const getSavedNameForPhone = (phone) => {
  try {
    const key = normalizePhoneKey(phone);
    if (!key) return '';
    const map = JSON.parse(localStorage.getItem(PHONE_NAMES_KEY) || '{}');
    return map[key] || '';
  } catch (_) {
    return '';
  }
};

const saveNameForPhone = (phone, name) => {
  try {
    const key = normalizePhoneKey(phone);
    const trimmed = String(name || '').trim();
    if (!key || !trimmed) return;
    const map = JSON.parse(localStorage.getItem(PHONE_NAMES_KEY) || '{}');
    map[key] = trimmed;
    localStorage.setItem(PHONE_NAMES_KEY, JSON.stringify(map));
  } catch (_) {}
};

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
      displayName: user.displayName || getSavedNameForPhone(user.phoneNumber) || '',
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
        displayName: user.displayName || '',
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
      let existingName = result.user.displayName || getSavedNameForPhone(result.user.phoneNumber) || '';
      if (!existingName && db && result.user.uid) {
        try {
          const snap = await getDoc(doc(db, 'users', result.user.uid));
          if (snap.exists() && snap.data()?.displayName) {
            existingName = snap.data().displayName;
            saveNameForPhone(result.user.phoneNumber, existingName);
          }
        } catch (_) {}
      }
      const hydratedUser = {
        ...result.user,
        uid: result.user.uid,
        phoneNumber: result.user.phoneNumber || '',
        email: result.user.email || '',
        photoURL: result.user.photoURL || '',
        displayName: existingName
      };
      saveUserSession(hydratedUser);
      await syncUserProfile(hydratedUser, { authProvider: 'phone' });
    }
    return result;
  };

  // 5. Direct Mobile Login (when OTP verification is disabled or fallback verified)
  const loginWithMobileNumber = async (phoneNumber) => {
    const cleanDigits = String(phoneNumber || '').replace(/\D/g, '');
    const formattedPhone = String(phoneNumber || '').startsWith('+')
      ? String(phoneNumber).trim()
      : `+${cleanDigits}`;
    const uid = 'phone_' + cleanDigits;

    let savedName = getSavedNameForPhone(formattedPhone) || '';
    if (!savedName && db) {
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (snap.exists() && snap.data()?.displayName) {
          savedName = snap.data().displayName;
          saveNameForPhone(formattedPhone, savedName);
        }
      } catch (_) {}
    }

    const mobileUser = {
      uid,
      displayName: savedName,
      email: '',
      phoneNumber: formattedPhone,
      photoURL: ''
    };
    saveUserSession(mobileUser);
    await syncUserProfile(mobileUser, { authProvider: 'phone' });
    return mobileUser;
  };

  // Update logged-in customer profile (e.g., when they enter their name during checkout)
  const updateCustomerProfile = async ({ displayName, phoneNumber } = {}) => {
    const trimmedName = String(displayName || '').trim();
    const targetPhone = phoneNumber || currentUser?.phoneNumber || '';
    if (trimmedName && targetPhone) {
      saveNameForPhone(targetPhone, trimmedName);
    }

    if (!currentUser) return null;

    const updatedUser = {
      ...currentUser,
      displayName: trimmedName || currentUser.displayName || '',
      phoneNumber: targetPhone || currentUser.phoneNumber || ''
    };

    saveUserSession(updatedUser);

    if (auth?.currentUser && trimmedName) {
      try {
        await updateProfile(auth.currentUser, { displayName: trimmedName });
      } catch (_) {}
    }

    await syncUserProfile(updatedUser);
    return updatedUser;
  };

  // Demo Login Fallback
  const loginAsDemoUser = (name = '', email = '', phone = '') => {
    const cleanDigits = String(phone || '').replace(/\D/g, '');
    const demoUser = {
      uid: 'diner_' + (cleanDigits || Date.now().toString(36)),
      displayName: name || '',
      email: email || '',
      phoneNumber: phone || '',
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
        loginWithMobileNumber,
        updateCustomerProfile,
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
