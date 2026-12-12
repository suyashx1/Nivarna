import React, { useState } from 'react';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Chrome,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  LogOut,
  Loader2,
} from 'lucide-react';
import { Button, Badge, Card } from './ui';
import {
  isValidEmailFormat,
  checkEmailExistsInDatabase,
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  resendVerificationEmail,
  reloadAndVerifyCurrentUser,
  sendPasswordReset,
  logoutUser,
  formatFirebaseAuthError,
} from '../services/firebaseAuth';
import { isFirebaseConfigured } from '../services/firebaseClient';

export default function AuthPage({ pendingUser, onVerifiedUser }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [checkingEmail, setCheckingEmail] = useState(false);
  const [existingEmailAlert, setExistingEmailAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setInfoMsg('');
    if (nextMode === 'signin') {
      setExistingEmailAlert(null);
    }
  };

  const runDatabaseEmailCheck = async (targetEmail) => {
    if (mode !== 'signup' || !isValidEmailFormat(targetEmail)) {
      setExistingEmailAlert(null);
      return null;
    }

    setCheckingEmail(true);
    try {
      const result = await checkEmailExistsInDatabase(targetEmail);
      if (result.exists) {
        setExistingEmailAlert(result);
      } else {
        setExistingEmailAlert(null);
      }
      return result;
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const user = await loginWithGoogle();
      if (user?.emailVerified) {
        onVerifiedUser?.(user);
      } else {
        setInfoMsg(
          'Your Google account needs email verification. Check your inbox and click "I\'ve Verified — Continue".'
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'google'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!isValidEmailFormat(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const dbCheck = await runDatabaseEmailCheck(email);
        if (dbCheck?.exists) {
          setErrorMsg(dbCheck.message);
          return;
        }
        const user = await registerWithEmail(email, password, displayName);
        if (user?.emailVerified) {
          onVerifiedUser?.(user);
        } else {
          setInfoMsg(
            `Verification link sent to ${email.trim()}. Verify your email to enter Nivarna.`
          );
        }
      } catch (err) {
        if (err.code === 'auth/account-already-exists') {
          setExistingEmailAlert({
            exists: true,
            providers: err.providers || ['password'],
            hasGoogle: (err.providers || []).includes('google.com'),
            message: err.message,
          });
        }
        setErrorMsg(formatFirebaseAuthError(err, 'signup'));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Sign In mode
    setSubmitting(true);
    try {
      const user = await loginWithEmail(email, password);
      if (user?.emailVerified) {
        onVerifiedUser?.(user);
      } else {
        setInfoMsg(
          `Your account (${email.trim()}) is not verified yet. Check your inbox or click Resend below.`
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'signin'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!isValidEmailFormat(email)) {
      setErrorMsg('Enter your account email first, then click Forgot password.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setInfoMsg(`Password reset link sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'reset'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const updated = await reloadAndVerifyCurrentUser();
      if (updated?.emailVerified) {
        onVerifiedUser?.(updated);
      } else {
        setErrorMsg(
          'Email is still unverified. Click the verification link in your inbox, then try again.'
        );
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'verify'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setInfoMsg(`Verification email re-sent to ${pendingUser?.email}.`);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, 'verify'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOutPending = async () => {
    setErrorMsg('');
    setInfoMsg('');
    await logoutUser();
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#060913] px-4 py-10 text-slate-100">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -left-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="animate-float-slow absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-emerald-400 p-[1px] shadow-lg shadow-cyan-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[15px] bg-[#080D1B]">
              <Sparkles className="h-6 w-6 text-cyan-300" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
            Nivarna
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Campus Helpdesk · Repairs · Confidential Complaints · Lost &amp; Found
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          {!isFirebaseConfigured ? (
            <div className="space-y-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Firebase Configuration Required
              </div>
              <p className="leading-relaxed text-slate-300">
                Set <code className="font-mono text-cyan-200">VITE_FIREBASE_API_KEY</code>,{' '}
                <code className="font-mono text-cyan-200">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
                <code className="font-mono text-cyan-200">VITE_FIREBASE_PROJECT_ID</code>, and{' '}
                <code className="font-mono text-cyan-200">VITE_FIREBASE_APP_ID</code> in{' '}
                <code className="font-mono">.env</code> or Vercel Environment Variables to enable
                Google &amp; Email login.
              </p>
            </div>
          ) : pendingUser && !pendingUser.emailVerified ? (
            /* Verification Gate for signed-in but unverified accounts */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="warning">Verification Required</Badge>
                <span className="font-mono text-[11px] text-slate-400">
                  {pendingUser.provider === 'google.com' ? 'Google Account' : 'Email Account'}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Verify your email to enter
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  We sent a verification link to{' '}
                  <strong className="text-cyan-200">{pendingUser.email}</strong>. Confirm the link
                  so your account and campus records stay protected.
                </p>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <Button
                  className="w-full"
                  disabled={submitting}
                  onClick={handleCheckVerification}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  I&apos;ve Verified — Continue
                </Button>

                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={submitting}
                  onClick={handleResendVerification}
                >
                  <RefreshCw className="h-4 w-4" />
                  Resend Verification Email
                </Button>

                <Button
                  variant="ghost"
                  className="w-full"
                  disabled={submitting}
                  onClick={handleSignOutPending}
                >
                  <LogOut className="h-4 w-4" />
                  Use Another Account
                </Button>
              </div>
            </div>
          ) : (
            /* Sign In / Create Account Form */
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Badge tone="success">
                  <ShieldCheck className="h-3 w-3" />
                  Firebase Secured Access
                </Badge>
                <span className="text-[11px] text-slate-400">User-scoped data</span>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-2 rounded-2xl border border-white/10 bg-[#060913] p-1">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('signin')}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    mode === 'signin'
                      ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white ring-1 ring-cyan-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('signup')}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    mode === 'signup'
                      ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white ring-1 ring-cyan-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Google Sign-In & Verification */}
              <Button
                variant="secondary"
                className="w-full"
                disabled={submitting}
                onClick={handleGoogleSignIn}
              >
                <Chrome className="h-4 w-4 text-cyan-300" />
                Continue with Google
              </Button>

              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <div className="h-px flex-1 bg-white/10" />
                <span>or use email &amp; password</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Existing User Database Check Alert */}
              {mode === 'signup' && existingEmailAlert?.exists && (
                <div className="space-y-2 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p className="leading-relaxed">{existingEmailAlert.message}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-6">
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('signin')}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/30"
                    >
                      Switch to Sign In
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    {existingEmailAlert.hasGoogle && (
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        Sign in with Google
                      </button>
                    )}
                  </div>
                </div>
              )}

              {errorMsg && !existingEmailAlert?.exists && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleEmailSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-white/10 bg-[#060913] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">Email Address</label>
                    {checkingEmail && (
                      <span className="flex items-center gap-1 text-[11px] text-cyan-300">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Checking database...
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (existingEmailAlert) setExistingEmailAlert(null);
                      }}
                      onBlur={() => runDatabaseEmailCheck(email)}
                      placeholder="you@campus.edu"
                      className="w-full rounded-xl border border-white/10 bg-[#060913] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">Password</label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[11px] font-medium text-cyan-300 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-white/10 bg-[#060913] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                    />
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-xl border border-white/10 bg-[#060913] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting || checkingEmail || (mode === 'signup' && existingEmailAlert?.exists)}
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === 'signin' ? 'Sign In' : 'Create Account & Verify Email'}
                </Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
