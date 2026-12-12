"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { ProductArt } from "@/components/product/ProductArt";
import {
  DEMO_OTP_HINT,
  isValidIdentifier,
  normalizeIdentifier,
  useAuthStore,
  useHydrated,
} from "@/stores/authStore";

type Step = "start" | "otp" | "name";

const GOOGLE_ACCOUNTS = [
  { name: "Aanya Sharma", email: "aanya.sharma@gmail.com" },
  { name: "Riya Mehta", email: "riya.mehta@gmail.com" },
];

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/";
  const { users, user, exists, signIn, createAccount } = useAuthStore();
  const hydrated = useHydrated();

  const [step, setStep] = useState<Step>("start");
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [name, setName] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const { type, value: identifier } = normalizeIdentifier(raw);
  const isNew = !exists(identifier);
  const existingName = users[identifier]?.name;

  // Already signed in → go straight on
  useEffect(() => {
    if (hydrated && user && !busy) router.replace(next);
  }, [hydrated, user, busy, next, router]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isValidIdentifier(raw)) {
      setError("Enter a valid email address or 10-digit mobile number.");
      return;
    }
    setStep("otp");
    setDigits(Array(6).fill(""));
    setSeconds(30);
    setTimeout(() => boxes.current[0]?.focus(), 50);
  };

  const onDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, "");
    if (!d) {
      setDigits((p) => p.map((x, j) => (j === i ? "" : x)));
      return;
    }
    if (d.length > 1) {
      // pasted code
      const arr = d.slice(0, 6).split("");
      setDigits(Array.from({ length: 6 }, (_, j) => arr[j] ?? ""));
      boxes.current[Math.min(arr.length, 5)]?.focus();
      return;
    }
    setDigits((p) => p.map((x, j) => (j === i ? d : x)));
    if (i < 5) boxes.current[i + 1]?.focus();
  };

  const onKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus();
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.join("").length < 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setError("");
    if (isNew) {
      setStep("name");
    } else {
      setBusy(true);
      signIn(identifier);
      router.replace(next);
    }
  };

  const finishSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please tell us your name.");
      return;
    }
    setBusy(true);
    createAccount(identifier, name.trim(), type);
    router.replace(next);
  };

  const googleSignIn = (acct: { name: string; email: string }) => {
    setBusy(true);
    if (exists(acct.email)) signIn(acct.email);
    else createAccount(acct.email, acct.name, "google");
    router.replace(next);
  };

  return (
    <div className="min-h-[calc(100vh-110px)] grid lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blush via-[#f6e4dd] to-sage/60 p-12 relative overflow-hidden">
        <div>
          <p className="text-plum/80 text-xs tracking-[0.25em] uppercase mb-4">YouGirl Organic Skincare</p>
          <h2 className="font-display text-4xl text-plum leading-tight max-w-sm">
            Your skin, understood. Your routine, simplified.
          </h2>
        </div>
        <div className="flex gap-4 items-end my-10">
          <div className="w-40 h-52 rounded-3xl overflow-hidden shadow-xl rotate-[-4deg]">
            <ProductArt name="Rose Clay Cleanser" category="cleansers" className="w-full h-full" />
          </div>
          <div className="w-44 h-60 rounded-3xl overflow-hidden shadow-xl">
            <ProductArt name="Rosehip Glow Serum" category="serums" className="w-full h-full" />
          </div>
          <div className="w-36 h-48 rounded-3xl overflow-hidden shadow-xl rotate-[5deg]">
            <ProductArt name="Shea Butter Rich Cream" category="moisturizers" className="w-full h-full" />
          </div>
        </div>
        <ul className="space-y-3 text-sm text-plum/90">
          <li className="flex items-center gap-3"><Leaf className="w-4 h-4" /> Track orders and reorder in one tap</li>
          <li className="flex items-center gap-3"><Sparkles className="w-4 h-4" /> Save your skin-quiz routine</li>
          <li className="flex items-center gap-3"><ShieldCheck className="w-4 h-4" /> No passwords to remember</li>
        </ul>
      </aside>

      {/* Form */}
      <section className="flex items-center justify-center px-5 py-12 bg-cream">
        <div className="w-full max-w-md">
          {step !== "start" && (
            <button
              onClick={() => {
                setError("");
                setStep(step === "name" ? "otp" : "start");
              }}
              className="flex items-center gap-1.5 text-sm text-taupe hover:text-plum mb-6"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}

          {step === "start" && (
            <>
              <h1 className="font-display text-3xl text-charcoal mb-2">Welcome to YouGirl</h1>
              <p className="text-taupe mb-8">
                Sign in or create an account. We&apos;ll figure out which one you need.
              </p>

              <button
                onClick={() => setGoogleOpen(true)}
                className="w-full flex items-center justify-center gap-3 border border-sand bg-white rounded-xl py-3 font-medium text-charcoal hover:border-plum/40 hover:shadow-sm transition-all"
              >
                <GoogleLogo /> Continue with Google
              </button>

              <div className="flex items-center gap-4 my-6">
                <span className="flex-1 h-px bg-sand" />
                <span className="text-xs text-taupe uppercase tracking-widest">or</span>
                <span className="flex-1 h-px bg-sand" />
              </div>

              <form onSubmit={sendCode} noValidate>
                <label className="block text-sm font-medium text-charcoal mb-2">Email or mobile number</label>
                <input
                  value={raw}
                  onChange={(e) => {
                    setRaw(e.target.value);
                    setError("");
                  }}
                  inputMode="email"
                  autoComplete="username"
                  placeholder="you@example.com or 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border border-sand bg-white placeholder:text-taupe/60 focus:outline-none focus:border-plum focus:ring-2 focus:ring-plum/10"
                />
                {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
                <button
                  type="submit"
                  className="w-full mt-4 bg-plum text-white rounded-xl py-3 font-semibold hover:bg-plum-light transition-colors"
                >
                  Continue
                </button>
              </form>

              <p className="text-xs text-taupe mt-6 leading-relaxed">
                We&apos;ll send a 6-digit code to verify it&apos;s you. This is a sample store, so no real
                message is sent and no data leaves your browser.
              </p>
            </>
          )}

          {step === "otp" && (
            <form onSubmit={verify}>
              <h1 className="font-display text-3xl text-charcoal mb-2">
                {isNew ? "Let’s get you started" : `Welcome back${existingName ? `, ${existingName.split(" ")[0]}` : ""}`}
              </h1>
              <p className="text-taupe mb-1">
                Enter the 6-digit code sent to <strong className="text-charcoal">{raw.trim()}</strong>
              </p>
              <p className="text-xs text-plum/80 mb-6">
                {isNew ? "New here? We’ll create your account after this step." : "Good to see you again."}
              </p>

              <div className="flex gap-2 sm:gap-3 mb-3">
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      boxes.current[i] = el;
                    }}
                    value={d}
                    onChange={(e) => onDigit(i, e.target.value)}
                    onKeyDown={(e) => onKey(i, e)}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    aria-label={`Digit ${i + 1}`}
                    className="w-full aspect-square max-w-[56px] text-center text-xl font-semibold rounded-xl border border-sand bg-white focus:outline-none focus:border-plum focus:ring-2 focus:ring-plum/10"
                  />
                ))}
              </div>
              {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

              <p className="text-xs bg-blush/40 text-plum rounded-lg px-3 py-2 mb-5">
                Demo mode: enter {DEMO_OTP_HINT} to continue.
              </p>

              <button type="submit" className="w-full bg-plum text-white rounded-xl py-3 font-semibold hover:bg-plum-light transition-colors">
                {isNew ? "Verify & continue" : "Verify & sign in"}
              </button>

              <p className="text-sm text-taupe text-center mt-5">
                {seconds > 0 ? (
                  <>Resend code in {seconds}s</>
                ) : (
                  <button type="button" onClick={() => setSeconds(30)} className="text-plum font-medium hover:underline">
                    Resend code
                  </button>
                )}
              </p>
            </form>
          )}

          {step === "name" && (
            <form onSubmit={finishSignup}>
              <h1 className="font-display text-3xl text-charcoal mb-2">Almost there</h1>
              <p className="text-taupe mb-6">
                Verified. What should we call you? This creates your YouGirl account.
              </p>
              <label className="block text-sm font-medium text-charcoal mb-2">Your name</label>
              <input
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="First and last name"
                className="w-full px-4 py-3 rounded-xl border border-sand bg-white focus:outline-none focus:border-plum focus:ring-2 focus:ring-plum/10"
              />
              {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
              <button type="submit" className="w-full mt-4 bg-plum text-white rounded-xl py-3 font-semibold hover:bg-plum-light transition-colors">
                Create my account
              </button>
              <p className="text-xs text-taupe mt-4">
                By continuing you agree to the Terms and Privacy Policy (sample text).
              </p>
            </form>
          )}

          <p className="text-center text-sm text-taupe mt-10">
            <Link href="/" className="hover:text-plum">← Back to the store</Link>
          </p>
        </div>
      </section>

      {/* Google account chooser (demo) */}
      {googleOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4" onClick={() => setGoogleOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-1"><GoogleLogo /><span className="text-sm text-charcoal/70">Sign in with Google</span></div>
            <h3 className="font-display text-xl text-charcoal mt-3 mb-1">Choose an account</h3>
            <p className="text-xs text-taupe mb-4">to continue to YouGirl (demo accounts)</p>
            {GOOGLE_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                onClick={() => googleSignIn(a)}
                className="w-full flex items-center gap-3 text-left px-3 py-3 rounded-xl hover:bg-cream border-t border-sand first:border-t-0"
              >
                <span className="w-9 h-9 rounded-full bg-plum text-white font-bold flex items-center justify-center">{a.name[0]}</span>
                <span>
                  <span className="block text-sm font-medium text-charcoal">{a.name}</span>
                  <span className="block text-xs text-taupe">{a.email}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}
