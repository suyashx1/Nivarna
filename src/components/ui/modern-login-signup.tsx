"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import NivarnaLogo from "@/components/NivarnaLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useTheme } from "@/services/theme";

export interface ExistingEmailCheckResult {
  exists: boolean;
  message?: string;
  hasGoogle?: boolean;
  providers?: string[];
}

export interface PendingFirebaseUser {
  email?: string;
  provider?: string;
  emailVerified?: boolean;
}

export interface ModernLoginSignupProps {
  className?: string;
  initialIsLogin?: boolean;
  onClose?: () => void;
  isFirebaseConfigured?: boolean;
  pendingUser?: PendingFirebaseUser | null;
  submitting?: boolean;
  checkingEmail?: boolean;
  existingEmailAlert?: ExistingEmailCheckResult | null;
  errorMsg?: string;
  infoMsg?: string;
  onModeChange?: (isLogin: boolean) => void;
  onEmailBlur?: (email: string, isLogin: boolean) => void;
  onSignInEmail?: (email: string, password: string) => Promise<void> | void;
  onSignUpEmail?: (
    email: string,
    password: string,
    confirmPassword: string,
    displayName: string
  ) => Promise<void> | void;
  onGoogleAuth?: () => Promise<void> | void;
  onForgotPassword?: (email: string) => Promise<void> | void;
  onCheckVerification?: () => Promise<void> | void;
  onResendVerification?: () => Promise<void> | void;
  onSignOutPending?: () => Promise<void> | void;
  onClearExistingAlert?: () => void;
}

export default function Component({
  className,
  initialIsLogin = true,
  onClose,
  isFirebaseConfigured = true,
  pendingUser = null,
  submitting = false,
  checkingEmail = false,
  existingEmailAlert = null,
  errorMsg = "",
  infoMsg = "",
  onModeChange,
  onEmailBlur,
  onSignInEmail,
  onSignUpEmail,
  onGoogleAuth,
  onForgotPassword,
  onCheckVerification,
  onResendVerification,
  onSignOutPending,
  onClearExistingAlert,
}: ModernLoginSignupProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isDark } = useTheme();
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    setIsLogin(initialIsLogin);
  }, [initialIsLogin]);

  useEffect(() => {
    let active = true;
    let renderer: THREE.WebGLRenderer | undefined;
    let geometry: THREE.PlaneGeometry | undefined;
    let material: THREE.ShaderMaterial | undefined;
    let scene: THREE.Scene | undefined;
    let camera: THREE.OrthographicCamera | undefined;
    let animationId = 0;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const dotVec = isDark
        ? new THREE.Vector3(0.75, 0.75, 0.75)
        : new THREE.Vector3(0.42, 0.49, 0.6);

      const uniforms = {
        u_time: { value: 0 },
        u_resolution: {
          value: new THREE.Vector2(window.innerWidth * 2, window.innerHeight * 2),
        },
        u_opacities: {
          value: isDark
            ? [0.16, 0.16, 0.24, 0.28, 0.35, 0.4, 0.5, 0.55, 0.6, 0.65]
            : [0.1, 0.1, 0.14, 0.18, 0.22, 0.25, 0.3, 0.34, 0.38, 0.42],
        },
        u_colors: {
          value: [dotVec, dotVec, dotVec, dotVec, dotVec, dotVec],
        },
        u_total_size: { value: 22.0 },
        u_dot_size: { value: 4.5 },
        u_reverse: { value: 0 },
      };

      material = new THREE.ShaderMaterial({
        vertexShader: `
          precision mediump float;
          uniform vec2 u_resolution;
          out vec2 fragCoord;
          void main() {
            gl_Position = vec4(position, 1.0);
            fragCoord = (position.xy + 1.0) * 0.5 * u_resolution;
            fragCoord.y = u_resolution.y - fragCoord.y;
          }
        `,
        fragmentShader: `
          precision mediump float;
          in vec2 fragCoord;

          uniform float u_time;
          uniform float u_opacities[10];
          uniform vec3 u_colors[6];
          uniform float u_total_size;
          uniform float u_dot_size;
          uniform vec2 u_resolution;
          uniform int u_reverse;

          out vec4 fragColor;

          float PHI = 1.61803398874989484820459;
          float random(vec2 xy) {
              return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x);
          }

          void main() {
              vec2 st = fragCoord.xy;
              st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));
              st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));

              float opacity = step(0.0, st.x) * step(0.0, st.y);

              vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));

              float frequency = 5.0;
              float show_offset = random(st2);
              float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
              opacity *= u_opacities[int(rand * 10.0)];
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
              opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));

              vec3 color = u_colors[int(show_offset * 6.0)];

              float animation_speed_factor = 3.0;
              vec2 center_grid = u_resolution / 2.0 / u_total_size;
              float dist_from_center = distance(center_grid, st2);

              float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);

              float current_timing_offset = timing_offset_intro;
              opacity *= step(current_timing_offset, u_time * animation_speed_factor);
              opacity *= clamp((1.0 - step(current_timing_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);

              fragColor = vec4(color, opacity);
              fragColor.rgb *= fragColor.a;
          }
        `,
        uniforms,
        glslVersion: THREE.GLSL3,
        blending: THREE.NormalBlending,
        transparent: true,
      });

      geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const startTime = performance.now();
      const animate = () => {
        if (!active || !renderer || !scene || !camera) return;
        animationId = requestAnimationFrame(animate);
        uniforms.u_time.value = (performance.now() - startTime) / 1000.0;
        renderer.render(scene, camera);
      };
      animate();

      const handleResize = () => {
        if (!renderer) return;
        renderer.setSize(window.innerWidth, window.innerHeight);
        uniforms.u_resolution.value.set(window.innerWidth * 2, window.innerHeight * 2);
      };
      window.addEventListener("resize", handleResize);

      return () => {
        active = false;
        window.removeEventListener("resize", handleResize);
        if (animationId) cancelAnimationFrame(animationId);
        renderer?.dispose();
        geometry?.dispose();
        material?.dispose();
      };
    } catch {
      return undefined;
    }
  }, [isDark]);

  const switchMode = (nextIsLogin: boolean) => {
    setIsLogin(nextIsLogin);
    onModeChange?.(nextIsLogin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      onSignInEmail?.(email, password);
    } else {
      onSignUpEmail?.(email, password, confirmPassword, displayName);
    }
  };

  const inputClass =
    "nv-input w-full rounded-xl px-3.5 py-2.5 text-sm";
  const socialBtnClass =
    "flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50";
  const primaryBtnClass =
    "flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-3 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-55";

  const GoogleIcon = (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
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
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );

  const Logo = (
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-1.5">
      <NivarnaLogo size={34} />
    </div>
  );

  const Footer = (
    <p className="mt-4 text-center text-xs leading-relaxed text-[var(--color-text-secondary)]">
      Nivarna Campus Helpdesk · User-scoped Firebase Access
      <br />
      Verified Campus Email or Google Account required.
    </p>
  );

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[var(--color-bg)] px-4 py-8 text-[var(--color-text)]",
        className
      )}
    >
      {/* Subtle WebGL Dot canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 opacity-65" />

      {/* Radial vignette matched to current theme */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: isDark
            ? "radial-gradient(circle at center, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.2) 100%)"
            : "radial-gradient(circle at center, rgba(247,249,252,0.88) 0%, rgba(247,249,252,0.25) 100%)",
        }}
      />

      {/* Top Controls */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute left-4 top-4 z-[3] inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Nivarna
        </button>
      )}

      <div className="absolute right-4 top-4 z-[3] sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      {/* Auth Card */}
      <div className="relative z-[2] flex w-full max-w-[408px] flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 shadow-xl sm:p-8">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login page"
            className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {pendingUser && !pendingUser.emailVerified ? (
          <div className="flex w-full max-w-[360px] flex-col items-center text-center">
            {Logo}
            <h1 className="mb-1 font-display text-xl font-bold tracking-tight text-[var(--color-text)]">
              Verify your account
            </h1>
            <p className="mb-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              We sent a verification link to{" "}
              <strong className="text-[var(--color-text)]">{pendingUser.email}</strong>. Open the
              link so your account and campus data stay protected.
            </p>

            {errorMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-xl border border-[var(--color-error)]/35 bg-[var(--color-error-bg)] p-3 text-left text-xs text-[var(--color-error)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-xl border border-[var(--color-success)]/35 bg-[var(--color-success-bg)] p-3 text-left text-xs text-[var(--color-success)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div className="w-full space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={onCheckVerification}
                className={primaryBtnClass}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                I&apos;ve Verified — Continue
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={onResendVerification}
                className={socialBtnClass}
              >
                <RefreshCw className="h-4 w-4" />
                Resend Verification Email
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={onSignOutPending}
                className={socialBtnClass}
              >
                <LogOut className="h-4 w-4" />
                Use Another Account
              </button>
            </div>
            {Footer}
          </div>
        ) : (
          <div className="flex w-full max-w-[360px] flex-col items-center text-center">
            {Logo}
            <h1 className="mb-1 font-display text-[1.35rem] font-bold tracking-[-0.025em] text-[var(--color-text)]">
              {isLogin ? "Sign in to Nivarna" : "Create Nivarna Account"}
            </h1>
            <p className="mb-4 text-[0.85rem] leading-snug text-[var(--color-text-secondary)]">
              {isLogin
                ? "Sign in with your verified Google or campus email."
                : "Create a new account to get started."}
            </p>

            {!isFirebaseConfigured && (
              <div className="mb-3 w-full space-y-1 rounded-xl border border-[var(--color-warning)]/35 bg-[var(--color-warning-bg)] p-3 text-left text-[11px] text-[var(--color-warning)]">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Firebase keys not configured yet
                </div>
                <p className="leading-relaxed">
                  Add <code className="font-mono font-semibold">VITE_FIREBASE_*</code> in{" "}
                  <code className="font-mono">.env</code> or Vercel to activate live authentication.
                </p>
              </div>
            )}

            {/* Existing email check warning in Sign Up mode */}
            {!isLogin && existingEmailAlert?.exists && (
              <div className="mb-3 w-full space-y-2 rounded-xl border border-[var(--color-warning)]/35 bg-[var(--color-warning-bg)] p-3 text-left text-xs text-[var(--color-warning)]">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="leading-relaxed">{existingEmailAlert.message}</p>
                </div>
                <div className="flex flex-wrap gap-2 pl-6">
                  <button
                    type="button"
                    onClick={() => switchMode(true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
                  >
                    Switch to Sign In
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  {existingEmailAlert.hasGoogle && (
                    <button
                      type="button"
                      onClick={onGoogleAuth}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                    >
                      Sign in with Google
                    </button>
                  )}
                </div>
              </div>
            )}

            {errorMsg && !(!isLogin && existingEmailAlert?.exists) && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-xl border border-[var(--color-error)]/35 bg-[var(--color-error-bg)] p-3 text-left text-xs text-[var(--color-error)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-xl border border-[var(--color-success)]/35 bg-[var(--color-success-bg)] p-3 text-left text-xs text-[var(--color-success)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2.5 text-left">
              {!isLogin && (
                <input
                  className={inputClass}
                  type="text"
                  placeholder="Full Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              )}

              <div>
                <input
                  className={inputClass}
                  type="email"
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    onClearExistingAlert?.();
                  }}
                  onBlur={() => onEmailBlur?.(email, isLogin)}
                  required
                />
                {!isLogin && checkingEmail && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-[var(--color-primary)]">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Checking database...
                  </p>
                )}
              </div>

              <input
                className={inputClass}
                type="password"
                placeholder="Password (min 6 chars)"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {!isLogin && (
                <input
                  className={inputClass}
                  type="password"
                  placeholder="Confirm Password"
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              )}

              {isLogin && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onForgotPassword?.(email)}
                    className="text-[11px] font-medium text-[var(--color-primary)] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  !isFirebaseConfigured ||
                  submitting ||
                  checkingEmail ||
                  (!isLogin && Boolean(existingEmailAlert?.exists))
                }
                className={primaryBtnClass}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLogin ? "Continue with Email" : "Sign Up with Email"}
              </button>
            </form>

            <div className="my-3.5 h-px w-full bg-[var(--color-border)]" />

            <button
              type="button"
              disabled={!isFirebaseConfigured || submitting}
              onClick={onGoogleAuth}
              className={socialBtnClass}
            >
              {GoogleIcon}
              {isLogin ? "Continue with Google" : "Sign up with Google"}
            </button>

            <div className="mt-4 text-sm text-[var(--color-text-secondary)]">
              {isLogin ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode(false)}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode(true)}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
            {Footer}
          </div>
        )}
      </div>
    </div>
  );
}
