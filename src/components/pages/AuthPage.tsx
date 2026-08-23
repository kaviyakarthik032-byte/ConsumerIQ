import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { UserAccount } from '../../types';
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  resendVerificationEmail,
  checkEmailVerified,
  isFirebaseConfigured
} from '../../lib/firebase';

interface AuthPageProps {
  onSuccess: (account: UserAccount) => void;
  onBack: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBack }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unverifiedWarning, setUnverifiedWarning] = useState(false);

  // Handle email login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setErrorMsg('');
    setUnverifiedWarning(false);
    setIsLoading(true);

    try {
      if (isFirebaseConfigured) {
        const { user, error, isUnverified } = await signInWithEmail(email.trim(), password);

        if (error) {
          if (isUnverified) {
            setIsVerifyingEmail(true);
            setErrorMsg('Please verify your email before continuing.');
          } else {
            setErrorMsg(error);
          }
          setIsLoading(false);
          return;
        }

        if (user) {
          const account: UserAccount = {
            name: user.displayName || email.split('@')[0] || 'Founder',
            email: user.email || email.trim(),
            isLoggedIn: true,
            isVerified: true
          };
          onSuccess(account);
        }
      } else {
        // Fallback for development without active Firebase credentials
        const account: UserAccount = {
          name: email.split('@')[0] || 'Founder',
          email: email.trim(),
          isLoggedIn: true,
          isVerified: true
        };
        onSuccess(account);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle email registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setErrorMsg('');
    setUnverifiedWarning(false);
    setIsLoading(true);

    try {
      if (isFirebaseConfigured) {
        const { error } = await signUpWithEmail(email.trim(), password, name.trim());
        if (error) {
          setErrorMsg(error);
          setIsLoading(false);
          return;
        }
      }
      // After signup, display email verification screen
      setIsVerifyingEmail(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Resend Verification Email
  const handleResend = async () => {
    if (!email) return;
    setIsLoading(true);
    try {
      if (isFirebaseConfigured) {
        const res = await resendVerificationEmail(email.trim(), password);
        if (res.error) {
          setErrorMsg(res.error);
          setIsLoading(false);
          return;
        }
      }
      setResendSent(true);
      setTimeout(() => setResendSent(false), 6000);
    } catch {
      setErrorMsg('Failed to resend verification email.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle completion check after user confirms email in their inbox
  const handleCompleteVerification = async () => {
    setIsLoading(true);
    setErrorMsg('');

    if (isFirebaseConfigured) {
      // Re-check verification state
      const verified = await checkEmailVerified();
      if (!verified) {
        // Try sign in to refresh user status
        const { user, error, isUnverified } = await signInWithEmail(email.trim(), password);
        if (error || isUnverified || !user?.emailVerified) {
          setErrorMsg('Email is not verified yet. Please check your inbox and click the verification link.');
          setIsLoading(false);
          return;
        }

        const account: UserAccount = {
          name: name.trim() || user.displayName || email.split('@')[0] || 'Founder',
          email: email.trim(),
          isLoggedIn: true,
          isVerified: true
        };
        onSuccess(account);
        setIsLoading(false);
        return;
      }
    }

    const account: UserAccount = {
      name: name.trim() || email.split('@')[0] || 'Founder',
      email: email.trim(),
      isLoggedIn: true,
      isVerified: true
    };
    onSuccess(account);
    setIsLoading(false);
  };

  // Handle Google Sign-In with Firebase
  const handleGoogleOAuth = async () => {
    setErrorMsg('');
    setIsLoading(true);
    try {
      if (isFirebaseConfigured) {
        const { user, error } = await signInWithGoogle();
        if (error) {
          setErrorMsg(error);
          setIsLoading(false);
          return;
        }

        if (user) {
          const account: UserAccount = {
            name: user.displayName || 'Google Founder',
            email: user.email || 'founder@google.com',
            isLoggedIn: true,
            isVerified: true
          };
          onSuccess(account);
        }
      } else {
        const account: UserAccount = {
          name: 'Google Founder',
          email: 'founder@google.com',
          isLoggedIn: true,
          isVerified: true
        };
        onSuccess(account);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Google sign in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="auth-page-container" className="min-h-[calc(100vh-140px)] flex flex-col justify-center py-8 px-4 w-full max-w-full overflow-x-hidden">
      <div className="max-w-md w-full mx-auto">
        {/* Back Link */}
        <button
          id="auth-back-to-landing-btn"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Landing</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white/90 backdrop-blur-md rounded-3xl border border-white/80 shadow-lg shadow-indigo-500/5 p-6 sm:p-8 relative overflow-hidden"
        >
          {/* Subtle pastel ambient card glow */}
          <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-[#FEF9C3]/60 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-32 h-32 rounded-full bg-[#FCE7F3]/60 blur-2xl pointer-events-none" />

          <AnimatePresence mode="wait">
            {isVerifyingEmail ? (
              /* Email Verification Screen */
              <motion.div
                key="verification-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="text-center py-2 relative z-10"
              >
                <div className="relative w-16 h-16 rounded-2xl bg-linear-to-tr from-amber-400 via-rose-400 to-indigo-500 text-white flex items-center justify-center mx-auto mb-4 ring-4 ring-white shadow-md shadow-rose-200/50">
                  <Mail className="w-8 h-8 text-white drop-shadow-xs" />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-xs">
                    <Sparkles className="w-3 h-3 text-indigo-600 fill-indigo-100" />
                  </div>
                </div>

                <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1.5">
                  Verification email sent
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mb-5 max-w-xs mx-auto leading-relaxed">
                  Please check your inbox and verify your email before continuing.
                </p>

                <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-4 mb-5 text-left space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Sent to: <strong className="text-slate-900">{email}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Click the confirmation link in the email to activate your account</span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="mb-4 text-xs font-medium text-rose-600 bg-rose-50 py-2.5 px-3 rounded-xl border border-rose-100 flex items-center gap-2 text-left">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {resendSent && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 text-xs font-medium text-emerald-700 bg-emerald-50 py-2 px-3 rounded-xl border border-emerald-100 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>A new verification link was sent to your inbox!</span>
                  </motion.div>
                )}

                <div className="space-y-3">
                  <button
                    id="btn-verify-continue"
                    onClick={handleCompleteVerification}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>I&apos;ve Verified — Continue</span>}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    id="btn-resend-verification"
                    onClick={handleResend}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-white/90 text-slate-700 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend Verification Email</span>
                  </button>

                  <button
                    id="btn-back-to-login"
                    onClick={() => {
                      setIsVerifyingEmail(false);
                      setActiveTab('login');
                      setErrorMsg('');
                    }}
                    className="w-full text-center text-xs font-semibold text-slate-500 hover:text-indigo-600 py-1.5 transition-colors cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </motion.div>
            ) : (
              /* Login & Registration Tabs */
              <motion.div
                key="auth-forms-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative z-10"
              >
                {/* Header with Signature Emblem */}
                <div className="text-center mb-6">
                  <div className="relative w-14 h-14 rounded-2xl bg-linear-to-tr from-amber-400 via-rose-400 to-indigo-500 flex items-center justify-center mx-auto mb-3 shadow-md shadow-rose-200/50 ring-4 ring-white">
                    <span className="text-white font-black text-2xl drop-shadow-xs">C</span>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-xs">
                      <Sparkles className="w-3 h-3 text-indigo-600 fill-indigo-100" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    Consumer<span className="text-indigo-600">IQ</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Validate Before You Build — Demand & viability intelligence
                  </p>
                </div>

                {/* Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-2xl mb-5">
                  <button
                    id="tab-login"
                    type="button"
                    onClick={() => {
                      setActiveTab('login');
                      setErrorMsg('');
                      setUnverifiedWarning(false);
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      activeTab === 'login'
                        ? 'bg-white text-indigo-600 shadow-2xs font-extrabold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    id="tab-create-account"
                    type="button"
                    onClick={() => {
                      setActiveTab('register');
                      setErrorMsg('');
                      setUnverifiedWarning(false);
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      activeTab === 'register'
                        ? 'bg-white text-indigo-600 shadow-2xs font-extrabold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {/* Social OAuth Buttons - Firebase Google Auth */}
                <div className="space-y-2.5 mb-5">
                  <button
                    id="auth-google-btn"
                    type="button"
                    onClick={handleGoogleOAuth}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
                </div>

                <div className="relative flex items-center justify-center my-4">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white/80 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    or continue with email
                  </span>
                  <div className="border-t border-slate-200 w-full" />
                </div>

                {/* Error Banner */}
                {errorMsg && (
                  <div className="mb-4 text-xs font-medium text-rose-700 bg-rose-50 py-2.5 px-3.5 rounded-2xl border border-rose-200/80 flex items-start gap-2 text-left">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <div>{errorMsg}</div>
                      {unverifiedWarning && (
                        <button
                          type="button"
                          onClick={handleResend}
                          className="mt-1.5 text-[11px] font-bold text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Resend verification email to {email}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Login Form */}
                {activeTab === 'login' && (
                  <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-email-input"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="founder@startup.io"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-password-input"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <button
                      id="auth-submit-login-btn"
                      type="submit"
                      disabled={isLoading}
                      className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In</span>}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {/* Create Account Form */}
                {activeTab === 'register' && (
                  <form onSubmit={handleRegisterSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-register-name-input"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Chen"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-register-email-input"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@startup.io"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-register-password-input"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-register-confirm-password-input"
                          type="password"
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <button
                      id="auth-submit-register-btn"
                      type="submit"
                      disabled={isLoading}
                      className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign Up</span>}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
