"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-[#E8DDD0] bg-white text-[#1A1A1A] placeholder:text-[#B8A89A] focus:outline-none focus:border-[#4A2942] focus:ring-2 focus:ring-[#4A2942]/10 transition-all text-sm";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] p-8">
      {success ? (
        <div className="text-center space-y-4">
          <div className="text-4xl">🎉</div>
          <p className="text-[#1A1A1A] font-semibold text-lg">Password updated!</p>
          <p className="text-sm text-[#8C7B6E]">Your password has been changed successfully.</p>
          <Link
            href="/login"
            className="inline-block mt-2 px-6 py-2.5 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors"
          >
            Sign in →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {!token && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm">
              Invalid reset link. Please request a new one.
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">New password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">Confirm new password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !token}
            className="w-full py-3 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Updating…" : "Update Password"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display text-3xl text-[#4A2942] font-bold tracking-tight">YouGirl</span>
            <div className="text-[10px] text-[#8C7B6E] tracking-widest uppercase mt-0.5">Organic Skincare</div>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-[#1A1A1A]">Set a new password</h1>
          <p className="text-sm text-[#8C7B6E] mt-1">Choose a strong password for your account.</p>
        </div>
        <Suspense fallback={<div className="bg-white rounded-2xl border border-[#E8DDD0] p-8 animate-pulse h-48" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}
