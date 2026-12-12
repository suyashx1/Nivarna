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
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

      const uniforms = {
        u_time: { value: 0 },
        u_resolution: {
          value: new THREE.Vector2(window.innerWidth * 2, window.innerHeight * 2),
        },
        u_opacities: {
          value: [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1.0],
        },
        u_colors: {
          value: [
            new THREE.Vector3(1, 1, 1),
            new THREE.Vector3(1, 1, 1),
            new THREE.Vector3(1, 1, 1),
            new THREE.Vector3(1, 1, 1),
            new THREE.Vector3(1, 1, 1),
            new THREE.Vector3(1, 1, 1),
          ],
        },
        u_total_size: { value: 20.0 },
        u_dot_size: { value: 6.0 },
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
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneFactor,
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
  }, []);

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
    "w-full rounded-md border border-[#333] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:border-neutral-400";
  const socialBtnClass =
    "flex w-full items-center justify-center gap-2 rounded-md border border-[#333] bg-transparent px-3 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50";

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
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#333] bg-[#111] text-white shadow-inner">
      <Sparkles className="h-5 w-5 text-cyan-300" />
    </div>
  );

  const Footer = (
    <p className="mt-4 text-center text-xs leading-relaxed text-[#777]">
      Nivarna Campus Helpdesk · User-scoped Firebase Access
      <br />
      Verified Campus Email or Google Account required.
    </p>
  );

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black px-4 py-8 text-white",
        className
      )}
    >
      {/* WebGL Dot canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0" />

      {/* Radial vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(circle at center, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 100%)",
        }}
      />

      {/* Back button when opened from website */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute left-4 top-4 z-[3] inline-flex items-center gap-1.5 rounded-lg border border-[#333] bg-[#121212]/90 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:border-neutral-500 hover:text-white sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Nivarna
        </button>
      )}

      {/* Modal card */}
      <div className="relative z-[2] flex w-full max-w-[400px] flex-col items-center rounded-xl border border-[#222] bg-[#121212]/95 p-7 shadow-[0_10px_40px_rgba(0,0,0,0.85)] backdrop-blur-md sm:p-8">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login page"
            className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {pendingUser && !pendingUser.emailVerified ? (
          <div className="flex w-full max-w-[360px] flex-col items-center text-center">
            {Logo}
            <h1 className="mb-1 text-xl font-semibold tracking-tight text-white">
              Verify your account
            </h1>
            <p className="mb-4 text-xs leading-relaxed text-[#888]">
              We sent a verification link to{" "}
              <strong className="text-white">{pendingUser.email}</strong>. Open the link so your
              account and campus data stay protected.
            </p>

            {errorMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-left text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-left text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div className="w-full space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={onCheckVerification}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#ededed] px-3 py-2.5 text-sm font-medium text-black transition hover:bg-white disabled:opacity-60"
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
            <h1 className="mb-1 text-[1.35rem] font-semibold tracking-[-0.025em] text-white">
              {isLogin ? "Sign in to Nivarna" : "Create Nivarna Account"}
            </h1>
            <p className="mb-4 text-[0.85rem] leading-snug text-[#888]">
              {isLogin
                ? "Sign in with your verified Google or campus email."
                : "Create a new account to get started."}
            </p>

            {!isFirebaseConfigured && (
              <div className="mb-3 w-full space-y-1 rounded-md border border-amber-500/35 bg-amber-500/10 p-3 text-left text-[11px] text-amber-100">
                <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Firebase keys not configured yet
                </div>
                <p className="leading-relaxed text-neutral-300">
                  Add <code className="font-mono text-cyan-200">VITE_FIREBASE_*</code> in{" "}
                  <code className="font-mono">.env</code> or Vercel to activate live authentication.
                </p>
              </div>
            )}

            {/* Existing email check warning in Sign Up mode */}
            {!isLogin && existingEmailAlert?.exists && (
              <div className="mb-3 w-full space-y-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-left text-xs text-amber-100">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p className="leading-relaxed">{existingEmailAlert.message}</p>
                </div>
                <div className="flex flex-wrap gap-2 pl-6">
                  <button
                    type="button"
                    onClick={() => switchMode(true)}
                    className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/30"
                  >
                    Switch to Sign In
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  {existingEmailAlert.hasGoogle && (
                    <button
                      type="button"
                      onClick={onGoogleAuth}
                      className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                    >
                      Sign in with Google
                    </button>
                  )}
                </div>
              </div>
            )}

            {errorMsg && !(!isLogin && existingEmailAlert?.exists) && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-left text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-3 flex w-full items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-left text-xs text-emerald-200">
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
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-neutral-400">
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
                    className="text-[11px] text-[#888] transition hover:text-white"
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
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#ededed] px-3 py-2.5 text-sm font-medium text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLogin ? "Continue with Email" : "Sign Up with Email"}
              </button>
            </form>

            <div className="my-3.5 h-px w-full bg-[#222]" />

            <button
              type="button"
              disabled={!isFirebaseConfigured || submitting}
              onClick={onGoogleAuth}
              className={socialBtnClass}
            >
              {GoogleIcon}
              {isLogin ? "Continue with Google" : "Sign up with Google"}
            </button>

            <div className="mt-4 text-sm text-[#888]">
              {isLogin ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode(false)}
                    className="font-medium text-white hover:underline"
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
                    className="font-medium text-white hover:underline"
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
