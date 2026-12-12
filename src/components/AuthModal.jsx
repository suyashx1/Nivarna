import React, { useState } from 'react';
import { X, Mail, Phone, ShieldCheck, EyeOff, Chrome } from 'lucide-react';
import { Button, Badge } from './ui';
import { USER_ROLES } from '../data/campusOpsData';
import {
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  startPhoneOtp,
  confirmPhoneOtp,
  loginAnonymously,
} from '../services/firebaseAuth';
import { isFirebaseConfigured } from '../services/firebaseClient';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [method, setMethod] = useState('email'); // 'email' | 'phone'
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState('student_faculty');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+91');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const finishAuth = (user) => {
    setError('');
    setConfirmationResult(null);
    onAuthSuccess(user);
    onClose();
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await loginWithGoogle(role);
      finishAuth(user);
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = isSignUp
        ? await registerWithEmail(email, password, displayName, role)
        : await loginWithEmail(email, password, role);
      finishAuth(user);
    } catch (err) {
      setError(err?.message || 'Email sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await startPhoneOtp(phoneNumber.trim(), 'recaptcha-container');
      setConfirmationResult(result);
    } catch (err) {
      setError(err?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await confirmPhoneOtp(confirmationResult, otpCode.trim(), role);
      finishAuth(user);
    } catch (err) {
      setError(err?.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymous = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await loginAnonymously();
      finishAuth(user);
    } catch (err) {
      setError(err?.message || 'Anonymous sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-[#0A1020] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <Badge tone={isFirebaseConfigured ? 'success' : 'warning'}>
              <ShieldCheck className="h-3 w-3" />
              {isFirebaseConfigured ? 'Firebase Auth Live' : 'Demo Auth (Ready for Firebase Keys)'}
            </Badge>
            <h2 id="auth-modal-title" className="mt-2 font-display text-xl font-bold text-white">
              Sign in to Nivarna
            </h2>
            <p className="text-xs text-slate-400">
              Choose your campus role and sign-in method.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Role Picker */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Your Campus Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
            >
              {USER_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Google Sign-In */}
          <Button
            variant="secondary"
            className="w-full"
            disabled={loading}
            onClick={handleGoogle}
          >
            <Chrome className="h-4 w-4 text-cyan-300" />
            Continue with Google
          </Button>

          {/* Email vs Phone Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#060913] p-1">
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                method === 'email' ? 'bg-cyan-400/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                method === 'phone' ? 'bg-cyan-400/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              Phone OTP
            </button>
          </div>

          {method === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {isSignUp && (
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address (e.g. name@college.edu)"
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {isSignUp ? 'Create Account' : 'Sign In with Email'}
              </Button>
              <button
                type="button"
                onClick={() => setIsSignUp((v) => !v)}
                className="block w-full text-center text-xs text-cyan-300 hover:underline"
              >
                {isSignUp ? 'Already have an account? Sign in' : 'New here? Create an account'}
              </button>
            </form>
          ) : !confirmationResult ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+919876543210"
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
              <div id="recaptcha-container" />
              <Button type="submit" className="w-full" disabled={loading}>
                Send Verification OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <p className="text-xs text-slate-300">
                Enter OTP sent to <strong>{phoneNumber}</strong>
                {!isFirebaseConfigured && ' (Demo OTP: 123456)'}
              </p>
              <input
                type="text"
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="6-digit OTP"
                className="w-full rounded-xl border border-white/10 bg-[#060913] px-3.5 py-2.5 font-mono text-sm text-white focus:outline-none"
              />
              <Button type="submit" className="w-full" disabled={loading}>
                Verify &amp; Sign In
              </Button>
            </form>
          )}

          {/* Anonymous option */}
          <div className="border-t border-white/10 pt-3">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              disabled={loading}
              onClick={handleAnonymous}
            >
              <EyeOff className="h-3.5 w-3.5" />
              Continue Anonymously (For Private Complaints)
            </Button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
