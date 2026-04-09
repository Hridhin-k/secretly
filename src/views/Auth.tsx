"use client";

import React from "react";
import {
  BadgeCheck,
  Chrome,
  Eye,
  EyeOff,
  Github,
  HelpCircle,
  LockOpen,
  Mail,
  Shield,
  Twitter,
} from "lucide-react";
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppData } from "../config/site-config-context";
import { useAuth } from "../auth/auth-provider";
import { useHideStaticData } from "../dev/hide-static-data";
import { cn } from "../lib/utils";

const STITCH_HERO_TEXTURE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuC8r6fLPUbI0BqN_4UXOz9etserdjtqC59Y5mszhcdol119Chz6qJXjw3D6bqzmU87cHsMbKefmZToZBYM8QSzxmOpn5rY9hDBOJGcZOOcJpPZN3WwcclCpp_hP6T36H6PHigcjMOcKKd8CxQq7pRf8-OI4yEFFSlx26e9_tCZLwBm2cvz80IHC6WAdIC7p7wr5yw4huGxrnKmFUtraRUjLjlfmypD8GVueAzq5yaj5n-v7EJ2U6NtpDUr8EDWuo8m7ADeDyek80zw";

const socialIconMap = { Chrome, Github, Twitter };

export const Auth = () => {
  const appData = useAppData();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hideStaticData } = useHideStaticData();
  const { login, register, loginWithProvider } = useAuth();
  const [isLogin, setIsLogin] = React.useState(true);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    const err = searchParams.get("error");
    if (err === "auth") {
      setError("Could not complete sign-in. Try again or use email.");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setPending(true);

    try {
      const result = isLogin
        ? await login({ email, password })
        : await register({ email, password });

      if (!result.ok) {
        setError(result.error ?? "Authentication failed.");
        return;
      }

      if (result.needsEmailConfirmation) {
        setSuccess("Check your email for a confirmation link, then sign in.");
        return;
      }

      router.replace("/");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <header className="hidden md:hidden fixed top-0 z-50 h-0 w-0 overflow-hidden" aria-hidden>
        <div className="flex items-center gap-2">
          <LockOpen className="h-5 w-5 text-primary" aria-hidden />
          <span className="bg-gradient-to-r from-primary to-tertiary bg-clip-text font-headline text-lg font-bold uppercase tracking-tighter text-transparent">
            Secretly
          </span>
        </div>
        <button
          type="button"
          className="text-on-surface-variant"
          aria-label="Help"
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      </header>

      <main className="relative flex min-h-dvh flex-col md:flex-row overflow-hidden auth-bg-confessional">
        <div className="pointer-events-none absolute left-[-12%] top-[-10%] h-[48%] w-[48%] rounded-full bg-primary/12 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-[-12%] right-[-10%] h-[42%] w-[42%] rounded-full bg-tertiary/10 blur-[130px]" />
        <div className="pointer-events-none absolute left-[35%] top-[18%] h-56 w-56 rounded-full bg-secondary/10 blur-[120px]" />

        {/* Left: brand (desktop) — Stitch Desktop Login */}
        <section className="relative hidden w-full overflow-hidden md:flex md:w-[56%] md:items-center md:justify-center md:p-12">
          <div className="relative z-10 max-w-[560px]">
            <div className="mb-10 flex items-center gap-3">
              <LockOpen className="h-10 w-10 text-primary md:h-11 md:w-11" strokeWidth={1.7} />
              <h1 className="bg-gradient-to-r from-primary via-primary-container to-tertiary bg-clip-text font-headline text-[64px] font-extrabold tracking-[-0.03em] text-transparent">
                SECRETLY
              </h1>
            </div>
            {!hideStaticData && (
              <>
                <p className="mb-5 font-headline text-[50px] font-light leading-[1.06] tracking-[-0.02em] text-on-surface">
                  The Digital <span className="font-normal italic text-tertiary">Confessional.</span>
                </p>
                <p className="max-w-[540px] font-sans text-[22px] leading-[1.45] text-on-surface-variant/95">
                  Speak your truth in the shadows. Share what cannot be said elsewhere. Your identity remains veiled
                  behind layers of encryption and anonymity.
                </p>
                <div className="mt-14 flex items-center gap-12">
                  <div className="flex flex-col">
                    <span className="font-headline text-[44px] font-bold leading-none text-on-surface">1.2M+</span>
                    <span className="font-sans text-xs font-semibold uppercase tracking-widest text-on-surface-variant/60">
                      Confessions
                    </span>
                  </div>
                  <div className="h-10 w-px bg-outline-variant/30" />
                  <div className="flex flex-col">
                    <span className="font-headline text-[44px] font-bold leading-none text-on-surface">Zero</span>
                    <span className="font-sans text-xs font-semibold uppercase tracking-widest text-on-surface-variant/60">
                      Trace Policy
                    </span>
                  </div>
                </div>
              </>
            )}
            {hideStaticData && (
              <p className="mt-4 max-w-md text-sm text-on-surface-variant">Marketing copy and hero texture hidden (dev toggle).</p>
            )}
          </div>
          {!hideStaticData && (
          <div className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay">
            <img
              alt=""
              src={STITCH_HERO_TEXTURE}
              className="h-full w-full object-cover"
            />
          </div>
          )}
        </section>

        {/* Right: form card */}
        <section className="relative z-20 flex w-full flex-1 items-start sm:items-center justify-center p-3 sm:p-5 md:w-[44%] md:border-l md:border-black/25 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="auth-glow auth-glass-card relative w-full max-w-[460px] mt-3 sm:mt-0 rounded-[1.25rem] sm:rounded-[2rem] border border-outline-variant/20 p-4 sm:p-6 md:p-9"
          >
            <div className="mb-4 sm:mb-5 flex flex-col items-center text-center md:hidden">
              <LockOpen className="mb-1.5 h-8 w-8 text-primary" />
              <h2 className="font-headline text-xl font-bold tracking-widest text-primary">SECRETLY</h2>
            </div>

            <div className="mb-4 sm:mb-6">
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl sm:rounded-2xl border border-outline-variant/20 bg-surface-container-low/60 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError(null);
                    setSuccess(null);
                  }}
                  className={cn(
                    "rounded-lg sm:rounded-xl px-3.5 py-2 text-sm font-bold transition-all",
                    isLogin
                      ? "bg-gradient-to-r from-primary/25 to-tertiary/20 text-on-surface shadow-[0_0_22px_rgba(234,135,255,0.18)]"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setError(null);
                    setSuccess(null);
                  }}
                  className={cn(
                    "rounded-lg sm:rounded-xl px-3.5 py-2 text-sm font-bold transition-all",
                    !isLogin
                      ? "bg-gradient-to-r from-primary/25 to-tertiary/20 text-on-surface shadow-[0_0_22px_rgba(234,135,255,0.18)]"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  Create account
                </button>
              </div>
              <h2 className="mb-1.5 font-headline text-[30px] sm:text-[34px] font-bold leading-tight text-on-surface">
                {isLogin ? "Welcome Back" : "Create your veil"}
              </h2>
              <p className="text-[13px] sm:text-[14px] text-on-surface-variant">
                {isLogin
                  ? "Step back into the veil to resume your secrets."
                  : "You’ll receive a unique anonymous handle automatically — no two souls share the same name."}
              </p>
            </div>

            <form className="space-y-3 sm:space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant"
                >
                  Email Address
                </label>
                <div className="group relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline transition-colors group-focus-within:text-primary" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="anonymous@soul.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant"
                  >
                    Password
                  </label>
                  {isLogin && (
                    <button type="button" className="text-[11px] font-semibold text-secondary transition-all hover:underline">
                      Lost your key?
                    </button>
                  )}
                </div>
                <div className="group relative">
                  <Shield className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline transition-colors group-focus-within:text-primary" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input auth-input-password rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-outline transition-colors hover:text-on-surface"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {isLogin && (
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={remember}
                    onClick={() => setRemember((v) => !v)}
                    className={cn(
                      "relative h-5 w-10 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      remember ? "bg-primary" : "bg-surface-container-highest",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-on-surface-variant shadow transition-transform",
                        remember && "translate-x-5 bg-on-surface",
                      )}
                    />
                  </button>
                  <span className="text-[13px] text-on-surface-variant">Keep me veiled (Remember Me)</span>
                </div>
              )}

              {error && <p className="text-sm font-medium text-red-400">{error}</p>}
              {success && <p className="text-sm font-medium text-emerald-400">{success}</p>}

              <button
                type="submit"
                disabled={pending}
                className="w-full rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary to-tertiary py-3.5 text-sm sm:text-base font-extrabold uppercase tracking-[0.14em] text-on-primary-fixed shadow-[0_0_36px_rgba(234,135,255,0.45)] transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
              >
                {pending ? "Please wait..." : isLogin ? "Enter the Shadows" : "Create your identity"}
              </button>
            </form>

            <div className="mt-5 border-t border-outline-variant/10 pt-4 text-center">
              <p className="text-sm text-on-surface-variant">
                {isLogin ? (
                  <>
                    New to the digital confessional?
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(false);
                        setError(null);
                        setSuccess(null);
                      }}
                      className="ml-1 font-semibold text-primary transition-colors hover:text-primary-container"
                    >
                      Create an Identity
                    </button>
                  </>
                ) : (
                  <>
                    Already veiled?
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(true);
                        setError(null);
                        setSuccess(null);
                      }}
                      className="ml-1 font-semibold text-primary transition-colors hover:text-primary-container"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>

            {!hideStaticData && (
            <div className="relative mt-5 hidden sm:flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant/20" />
              </div>
              <span className="relative z-10 bg-[rgba(37,37,46,0.85)] px-4 font-sans text-[10px] font-bold uppercase tracking-widest text-outline">
                Or continue with social login
              </span>
            </div>
            )}

            {!hideStaticData && (
            <div className="mt-4 hidden sm:grid grid-cols-3 gap-3">
              {appData.auth.socialProviders.map((provider, i) => {
                const Icon = socialIconMap[provider];
                return (
                  <button
                    type="button"
                    key={i}
                    disabled={pending}
                    onClick={async () => {
                      setError(null);
                      setSuccess(null);
                      setPending(true);
                      try {
                        const result = await loginWithProvider(provider);
                        if (!result.ok) {
                          setError(result.error ?? "Social login failed.");
                        }
                      } finally {
                        setPending(false);
                      }
                    }}
                    className="flex items-center justify-center rounded-2xl border border-outline-variant/20 bg-surface-container-low/80 py-4 transition-all hover:border-white/20 hover:bg-white/5 disabled:opacity-60"
                  >
                    <Icon className="h-6 w-6 text-outline transition-colors" />
                  </button>
                );
              })}
            </div>
            )}

            {!hideStaticData && (
            <p className="mt-5 hidden sm:block text-center text-xs text-on-surface-variant/80">
              By continuing, you agree to our{" "}
              <a href="#" className="text-on-surface underline underline-offset-4 transition-colors hover:text-primary">
                {appData.auth.legal.privacyLabel}
              </a>{" "}
              and{" "}
              <a href="#" className="text-on-surface underline underline-offset-4 transition-colors hover:text-primary">
                {appData.auth.legal.termsLabel}
              </a>
              .
            </p>
            )}
          </motion.div>

          {!hideStaticData && (
          <p className="absolute bottom-4 sm:bottom-6 left-1/2 hidden sm:flex w-full -translate-x-1/2 items-center justify-center gap-2 px-4 font-sans text-[10px] font-semibold uppercase tracking-widest text-outline">
            <BadgeCheck className="h-3 w-3 shrink-0" aria-hidden />
            End-to-End Encryption Enabled
          </p>
          )}
        </section>
      </main>
    </>
  );
};
