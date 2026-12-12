import React, { useState } from 'react';
import { X, LogIn, UserPlus, Chrome, ShieldCheck, AlertCircle } from 'lucide-react';
import { Button, Badge } from './ui';
import { USER_ROLES } from '../data/campusOpsData';

export default function AuthModal({
  isOpen,
  onClose,
  auth0Enabled,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  authError,
}) {
  const [role, setRole] = useState('student_faculty');

  if (!isOpen) return null;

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
            <Badge tone={auth0Enabled ? 'success' : 'warning'}>
              <ShieldCheck className="h-3 w-3" />
              {auth0Enabled ? 'Auth0 Universal Login' : 'Auth0 Setup Required'}
            </Badge>
            <h2 id="auth-modal-title" className="mt-2 font-display text-xl font-bold text-white">
              Sign in or Create Account
            </h2>
            <p className="text-xs text-slate-400">
              Select your campus role and continue with Auth0.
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Campus Role
            </label>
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

          {!auth0Enabled ? (
            <div className="space-y-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
              <p className="flex items-center gap-1.5 font-semibold text-amber-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Auth0 environment variables missing
              </p>
              <p className="leading-relaxed text-slate-300">
                Set <code className="font-mono text-cyan-200">VITE_AUTH0_DOMAIN</code> and{' '}
                <code className="font-mono text-cyan-200">VITE_AUTH0_CLIENT_ID</code> in{' '}
                <code className="font-mono">.env</code> (or Vercel Environment Variables) and add{' '}
                <code className="font-mono">{window.location.origin}</code> to Auth0 Allowed
                Callback, Logout, and Web Origins.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <Button className="w-full" onClick={() => onSignIn(role)}>
                <LogIn className="h-4 w-4" />
                Sign In with Auth0
              </Button>

              <Button variant="secondary" className="w-full" onClick={() => onSignUp(role)}>
                <UserPlus className="h-4 w-4" />
                Create Account (Sign Up)
              </Button>

              <Button variant="ghost" className="w-full" onClick={() => onGoogleSignIn(role)}>
                <Chrome className="h-4 w-4 text-cyan-300" />
                Continue with Google
              </Button>
            </div>
          )}

          {authError && (
            <p className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {authError.message || 'Authentication error occurred.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
