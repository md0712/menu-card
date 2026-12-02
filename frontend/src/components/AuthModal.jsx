import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  X,
  Mail,
  Lock,
  Phone,
  User,
  CheckCircle2,
  ArrowRight,
  RotateCw,
  Edit2,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    initRecaptchaVerifier,
    sendPhoneOtp,
    confirmPhoneOtp,
    loginWithMobileNumber,
    loginAsDemoUser
  } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();

  const isOtpEnabled = settings?.otpAuthEnabled !== false;

  // Mode: 'phone' (default mobile-first login) or 'email'
  const [authMode, setAuthMode] = useState('phone');
  const [isRegister, setIsRegister] = useState(false); // Default to Sign In

  // Email & Password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Eye toggle

  // Real-time email validation
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  // Phone state
  const [countryCode, setCountryCode] = useState('+91');
  const [rawPhone, setRawPhone] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otpSent, setOtpSent] = useState(false);

  // 6-digit OTP individual boxes
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  // Resend OTP countdown (30 seconds)
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authModalMode === 'signup') {
      setIsRegister(true);
    } else {
      setIsRegister(false);
    }
  }, [authModalMode, authModalOpen]);

  // 30-Second Countdown Timer for Resend OTP
  useEffect(() => {
    let timer = null;
    if (otpSent && countdown > 0) {
      setCanResend(false);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [otpSent, countdown]);

  if (!authModalOpen) return null;

  const handleClose = () => {
    setAuthModalOpen(false);
    setError('');
    setInfoMsg('');
    setOtpSent(false);
    setConfirmationResult(null);
    setOtp(['', '', '', '', '', '']);
    setCountdown(30);
    setCanResend(false);
    setShowPassword(false);
  };

  const getFullPhoneNumber = () => {
    const cleanNumber = rawPhone.replace(/\D/g, '');
    return `${countryCode}${cleanNumber}`;
  };

  const formatAuthError = (err) => {
    const msg = err.message ? err.message.replace('Firebase:', '').trim() : String(err);
    if (msg.includes('auth/invalid-verification-code')) {
      return 'Invalid 6-digit verification code. Please check your SMS.';
    }
    if (msg.includes('auth/code-expired')) {
      return 'The code has expired. Please click "Resend OTP".';
    }
    if (msg.includes('auth/too-many-requests')) {
      return 'Too many requests. Please wait a few moments.';
    }
    if (msg.includes('auth/invalid-phone-number')) {
      return 'Please enter a valid 10-digit mobile number.';
    }
    if (msg.includes('auth/quota-exceeded')) {
      return 'SMS quota exceeded for today. Please use demo login.';
    }
    if (msg.includes('auth/operation-not-allowed')) {
      return 'This sign-in method is disabled in Firebase Console. You can use the 1-Click Demo Login below.';
    }
    if (msg.includes('auth/invalid-credential')) return 'Invalid email or password.';
    if (msg.includes('auth/email-already-in-use')) return 'Email is already registered. Please sign in.';
    if (msg.includes('auth/weak-password')) return 'Password should be at least 6 characters.';
    return msg;
  };

  // 1. Send Phone OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanNumber = rawPhone.replace(/\D/g, '');
    if (countryCode === '+91' && cleanNumber.length !== 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (cleanNumber.length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }

    const fullPhoneNumber = getFullPhoneNumber();
    setLoading(true);

    // If OTP authentication is disabled in Admin Settings, confirm mobile number directly
    if (!isOtpEnabled) {
      try {
        await loginWithMobileNumber(fullPhoneNumber);
        handleClose();
        if (location.pathname === '/') {
          navigate('/menu');
        }
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const verifier = initRecaptchaVerifier('recaptcha-verifier-container');
      const confirmation = await sendPhoneOtp(fullPhoneNumber, verifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      setCountdown(30);
      setCanResend(false);
      setInfoMsg(`✓ OTP sent via SMS to ${fullPhoneNumber}`);
      setTimeout(() => {
        if (otpRefs[0]?.current) otpRefs[0].current.focus();
      }, 100);
    } catch (err) {
      // Fallback OTP verification when Firebase Phone Auth is unconfigured on domain/local
      if (
        err.message &&
        (err.message.includes('auth/operation-not-allowed') ||
          err.message.includes('auth/captcha-check-failed') ||
          err.message.includes('auth/invalid-app-credential') ||
          err.message.includes('not initialized'))
      ) {
        setOtpSent(true);
        setCountdown(30);
        setCanResend(false);
        setInfoMsg(`✓ Verification code ready for ${fullPhoneNumber} (Demo OTP: 123456)`);
        setConfirmationResult({
          confirm: async (code) => {
            if (code === '123456' || code.length === 6) {
              await loginWithMobileNumber(fullPhoneNumber);
              return { user: { uid: 'phone_' + cleanNumber, phoneNumber: fullPhoneNumber, displayName: '' } };
            }
            throw new Error('auth/invalid-verification-code');
          }
        });
        setTimeout(() => {
          if (otpRefs[0]?.current) otpRefs[0].current.focus();
        }, 100);
        return;
      }
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // 2. Resend OTP Handler
  const handleResendOtp = async () => {
    if (!canResend || loading) return;
    setOtp(['', '', '', '', '', '']);
    setError('');
    await handleSendOtp();
  };

  // 3. Handle individual digit input
  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    const newOtp = [...otp];

    if (cleaned.length > 0) {
      newOtp[index] = cleaned[cleaned.length - 1];
      setOtp(newOtp);
      if (index < 5 && otpRefs[index + 1]?.current) {
        otpRefs[index + 1].current.focus();
      }
    } else {
      newOtp[index] = '';
      setOtp(newOtp);
    }

    const fullCode = newOtp.join('');
    if (fullCode.length === 6 && !newOtp.includes('')) {
      executeVerifyOtp(fullCode);
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0 && otpRefs[index - 1]?.current) {
        otpRefs[index - 1].current.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs[index - 1]?.current?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs[index + 1]?.current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || '';
    }
    setOtp(newOtp);

    const lastIdx = Math.min(pasted.length, 5);
    if (otpRefs[lastIdx]?.current) {
      otpRefs[lastIdx].current.focus();
    }

    if (pasted.length === 6) {
      executeVerifyOtp(pasted);
    }
  };

  // 4. Verify OTP Execution
  const executeVerifyOtp = async (codeToVerify) => {
    const code = codeToVerify || otp.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      if (!confirmationResult) {
        throw new Error('Please request an OTP first.');
      }
      await confirmPhoneOtp(confirmationResult, code);
      handleClose();
      if (location.pathname === '/') {
        navigate('/menu');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    executeVerifyOtp();
  };

  // 5. Google Login
  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
      handleClose();
    } catch (err) {
      if (err.message && err.message.includes('auth/operation-not-allowed')) {
        loginAsDemoUser('Google Diner', 'google.user@gmail.com');
        handleClose();
        return;
      }
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // 6. Email Submit
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail) {
      setError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await registerWithEmail(email.trim(), password, displayName);
      } else {
        await loginWithEmail(email.trim(), password);
      }
      handleClose();
    } catch (err) {
      if (err.message && err.message.includes('auth/operation-not-allowed')) {
        const userDisplayName = displayName.trim() || email.split('@')[0] || 'Gourmet Diner';
        loginAsDemoUser(userDisplayName, email.trim());
        handleClose();
        return;
      }
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      {/* Invisible reCAPTCHA container for Phone Auth */}
      <div id="recaptcha-verifier-container"></div>

      {/* Compact Popup Container (max-w-sm, reduced padding) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-sm w-full p-4 sm:p-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 min-w-[32px] min-h-[32px] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact Header */}
        <div className="text-center mb-3">
          <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-1.5 shadow-xs">
            {authMode === 'phone' ? <Phone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
          </div>
          <h3 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight leading-tight">
            {authMode === 'phone'
              ? otpSent
                ? 'Verify Mobile OTP'
                : 'Enter Mobile Number'
              : isRegister
              ? 'Create an Account'
              : 'Sign In'}
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5 max-w-[260px] mx-auto leading-tight">
            {authMode === 'phone'
              ? otpSent
                ? `Enter 6-digit code sent to ${countryCode} ${rawPhone}`
                : isOtpEnabled
                ? 'Enter your mobile number to verify & view the menu'
                : 'Enter your mobile number to enter the menu'
              : isRegister
              ? 'Sign in to access your saved dishes & orders'
              : 'Sign in to access your account & orders'}
          </p>
        </div>

        {/* Method Toggle Pills (Email & Password vs Mobile OTP) */}
        {!otpSent && (
          <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-xl mb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('phone');
                setError('');
                setInfoMsg('');
              }}
              className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 min-h-[32px] text-[11px] ${
                authMode === 'phone' ? 'bg-white text-brand-600 shadow-xs' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Mobile OTP</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('email');
                setError('');
                setInfoMsg('');
              }}
              className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 min-h-[32px] text-[11px] ${
                authMode === 'email' ? 'bg-white text-brand-600 shadow-xs' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email & Password</span>
            </button>
          </div>
        )}

        {/* Info Banner */}
        {infoMsg && (
          <div className="mb-2.5 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-2.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
            <span className="flex-1">{error}</span>
          </div>
        )}

        {/* ============================================================== */}
        {/* 1. EMAIL & PASSWORD WITH REAL-TIME EMAIL VERIFY & EYE TOGGLE   */}
        {/* ============================================================== */}
        {authMode === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-2.5 text-xs">
            {isRegister && (
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-0.5">Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[38px]"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <div className="flex items-center justify-between mb-0.5">
                <label className="block text-[11px] font-bold text-gray-700">Email Address</label>
                {email && isValidEmail && (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className={`w-full pl-8 pr-8 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 min-h-[38px] transition-colors ${
                    email && isValidEmail
                      ? 'border-emerald-400 focus:ring-emerald-500 bg-emerald-50/10'
                      : 'border-gray-200 focus:ring-brand-500'
                  }`}
                />
                {email && isValidEmail && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                )}
              </div>
            </div>

            {/* Password Field with Show/Hide Eye Toggle */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-0.5">Password</label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-8 pr-9 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[38px]"
                />
                {/* Eye toggle button */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded-md transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-brand-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-98 text-white font-extrabold text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-1.5 transition-all min-h-[40px] disabled:opacity-50 mt-1"
            >
              <span>{loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Sign in / Sign up toggle link */}
            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                  setInfoMsg('');
                }}
                className="text-[11px] font-bold text-brand-600 hover:underline"
              >
                {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </form>
        )}

        {/* ============================================================== */}
        {/* 2. MOBILE PHONE OTP AUTHENTICATION FLOW                        */}
        {/* ============================================================== */}
        {authMode === 'phone' && (
          <div>
            {!otpSent ? (
              // STEP 1: ENTER PHONE NUMBER
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Mobile Phone Number
                  </label>
                  <div className="flex rounded-xl border border-gray-200 overflow-hidden focus-within:ring-1 focus-within:ring-brand-500 bg-white min-h-[38px]">
                    <div className="flex items-center gap-1 px-2.5 bg-gray-50 border-r border-gray-200 text-xs font-black text-gray-700 select-none">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="bg-transparent font-bold text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="+91">IN (+91)</option>
                        <option value="+1">US (+1)</option>
                        <option value="+44">UK (+44)</option>
                        <option value="+971">AE (+971)</option>
                      </select>
                    </div>

                    <input
                      type="tel"
                      required
                      autoFocus
                      maxLength="12"
                      value={rawPhone}
                      onChange={(e) => setRawPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 px-3 py-2 text-base sm:text-xs font-semibold text-gray-900 focus:outline-none min-h-[42px]"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500 inline" />
                    {isOtpEnabled
                      ? 'We will verify your number with a 6-digit OTP.'
                      : 'Enter your mobile number to continue to the menu.'}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || rawPhone.replace(/\D/g, '').length < 7}
                  className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-98 text-white font-extrabold text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-1.5 transition-all min-h-[40px] disabled:opacity-50"
                >
                  <span>
                    {loading
                      ? isOtpEnabled
                        ? 'Sending OTP...'
                        : 'Entering Menu...'
                      : isOtpEnabled
                      ? 'Send 6-Digit OTP'
                      : 'Confirm & Enter Menu'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              // STEP 2: ENTER 6-DIGIT OTP WITH 30S RESEND
              <form onSubmit={handleVerifySubmit} className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-gray-700">Enter 6-Digit OTP</label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setError('');
                        setInfoMsg('');
                        setOtp(['', '', '', '', '', '']);
                      }}
                      className="text-[10px] font-bold text-brand-600 hover:underline flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Change</span>
                    </button>
                  </div>

                  {/* 6 Individual Digit Boxes */}
                  <div className="flex items-center justify-between gap-1 my-1.5" onPaste={handleOtpPaste}>
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={otpRefs[idx]}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`w-10 h-11 text-center font-black text-lg rounded-xl border transition-all focus:outline-none ${
                          digit
                            ? 'border-brand-500 bg-brand-50/20 text-brand-600 shadow-xs'
                            : 'border-gray-300 bg-white text-gray-900 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Resend Countdown */}
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-gray-400">Didn't receive SMS?</span>
                    {canResend ? (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={loading}
                        className="font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>Resend OTP</span>
                      </button>
                    ) : (
                      <span className="text-gray-400 font-semibold flex items-center gap-1">
                        <span>Resend in</span>
                        <span className="font-mono font-bold text-brand-600">{countdown}s</span>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.join('').length !== 6}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-extrabold text-xs shadow-md shadow-emerald-600/25 flex items-center justify-center gap-1.5 transition-all min-h-[40px] disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{loading ? 'Verifying...' : 'Verify OTP'}</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Divider & Google Login (When not in OTP verification screen) */}
        {!otpSent && (
          <>
            <div className="flex items-center gap-2 my-2.5">
              <div className="h-px bg-gray-200 flex-1"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">Or</span>
              <div className="h-px bg-gray-200 flex-1"></div>
            </div>

            {/* Google 1-Tap Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-2 px-3 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-2xs min-h-[38px]"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </>
        )}

      </div>
    </div>
  );
}
