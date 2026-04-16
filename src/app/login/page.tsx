"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account/orders";
  const emailParam = searchParams.get("email") ?? "";
  const modeParam = searchParams.get("mode");

  const [mode, setMode] = useState<"signin" | "register">(
    modeParam === "register" ? "register" : "signin"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Sign in state
  const [signInEmail, setSignInEmail] = useState(emailParam);
  const [signInPassword, setSignInPassword] = useState("");

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState(emailParam);
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  useEffect(() => {
    if (emailParam) {
      setSignInEmail(emailParam);
      setRegEmail(emailParam);
    }
    if (modeParam === "register") setMode("register");
  }, [emailParam, modeParam]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: signInEmail,
        password: signInPassword,
        callbackUrl,
        redirect: false,
      });
      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else if (result?.url) {
        router.push(result.url);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (regPassword !== regConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Registration failed. Please try again.");
        return;
      }
      const result = await signIn("credentials", {
        email: regEmail,
        password: regPassword,
        callbackUrl,
        redirect: false,
      });
      if (result?.error) {
        setError("Account created! Please sign in.");
        setMode("signin");
        setSignInEmail(regEmail);
      } else if (result?.url) {
        router.push(result.url);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    setLoading(true);
    signIn("google", { callbackUrl });
  };

  const switchMode = (next: "signin" | "register") => {
    setMode(next);
    setError("");
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-[#E8DDD0] bg-white text-[#1A1A1A] placeholder:text-[#B8A89A] focus:outline-none focus:border-[#4A2942] focus:ring-2 focus:ring-[#4A2942]/10 transition-all text-sm";

  return (
    <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display text-3xl text-[#4A2942] font-bold tracking-tight">
              YouGirl
            </span>
            <div className="text-[10px] text-[#8C7B6E] tracking-widest uppercase mt-0.5">
              Organic Skincare
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] overflow-hidden">
          {/* ── Tab switcher ─────────────────────────────────────────── */}
          <div className="flex border-b border-[#E8DDD0]">
            <button
              onClick={() => switchMode("signin")}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                mode === "signin"
                  ? "bg-[#4A2942] text-white"
                  : "bg-white text-[#8C7B6E] hover:bg-[#FAF7F2]"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => switchMode("register")}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                mode === "register"
                  ? "bg-[#4A2942] text-white"
                  : "bg-white text-[#8C7B6E] hover:bg-[#FAF7F2]"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-8">
            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-xl font-bold text-[#1A1A1A]">
                {mode === "signin" ? "Welcome back" : "Join YouGirl"}
              </h1>
              <p className="text-sm text-[#8C7B6E] mt-1">
                {mode === "signin"
                  ? "Sign in to track your orders and access your account."
                  : "Create an account to place orders and track them anytime."}
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* ── Sign In form ──────────────────────────────────────── */}
            {mode === "signin" ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-[#1A1A1A]">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-[#4A2942] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                >
                  {loading ? "Signing in…" : "Sign In"}
                </button>

                {/* Divider */}
                <div className="relative my-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E8DDD0]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-3 text-[#8C7B6E]">or</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full py-3 border border-[#E8DDD0] text-[#1A1A1A] rounded-xl font-medium text-sm hover:bg-[#FAF7F2] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path
                      d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
                      fill="#34A853"
                    />
                    <path
                      d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </button>
              </form>
            ) : (
              /* ── Create Account form ───────────────────────────────── */
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Priya Sharma"
                    required
                    minLength={2}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="••••••••"
                    required
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                >
                  {loading ? "Creating account…" : "Create Account"}
                </button>

                {/* Divider */}
                <div className="relative my-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E8DDD0]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-3 text-[#8C7B6E]">or</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full py-3 border border-[#E8DDD0] text-[#1A1A1A] rounded-xl font-medium text-sm hover:bg-[#FAF7F2] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path
                      d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
                      fill="#34A853"
                    />
                    <path
                      d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
                      fill="#EA4335"
                    />
                  </svg>
                  Sign up with Google
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-[#8C7B6E] mt-6">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[#4A2942]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[#4A2942]">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

import { Suspense } from "react";

export default function LoginPageWrapper() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
