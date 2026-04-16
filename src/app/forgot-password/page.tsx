"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display text-3xl text-[#4A2942] font-bold tracking-tight">YouGirl</span>
            <div className="text-[10px] text-[#8C7B6E] tracking-widest uppercase mt-0.5">Organic Skincare</div>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-[#1A1A1A]">Forgot your password?</h1>
          <p className="text-sm text-[#8C7B6E] mt-1">No worries — we&apos;ll send you a reset link.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="text-4xl">✓</div>
              <p className="text-[#1A1A1A] font-semibold">Check your inbox</p>
              <p className="text-sm text-[#8C7B6E]">
                We&apos;ve sent a reset link to <span className="font-medium text-[#1A1A1A]">{email}</span>.
                It expires in 1 hour.
              </p>
              <Link
                href="/login"
                className="inline-block mt-2 text-sm text-[#4A2942] font-semibold hover:underline"
              >
                ← Back to login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#E8DDD0] bg-white text-[#1A1A1A] placeholder:text-[#B8A89A] focus:outline-none focus:border-[#4A2942] focus:ring-2 focus:ring-[#4A2942]/10 transition-all text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Sending…" : "Send Reset Link"}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-sm text-[#8C7B6E] hover:text-[#4A2942]">
                  ← Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
