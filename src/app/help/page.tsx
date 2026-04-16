"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

type IssueType = "DAMAGED_PRODUCT" | "EXPIRED_PRODUCT" | "WRONG_ITEM" | "MISSING_ITEM" | "OTHER";

const ISSUE_OPTIONS: { value: IssueType; icon: string; label: string }[] = [
  { value: "DAMAGED_PRODUCT", icon: "📦", label: "Received damaged product" },
  { value: "EXPIRED_PRODUCT", icon: "⏰", label: "Product seems expired" },
  { value: "WRONG_ITEM",      icon: "❌", label: "Wrong item delivered" },
  { value: "MISSING_ITEM",    icon: "🔍", label: "Item missing from order" },
  { value: "OTHER",           icon: "💬", label: "Other issue" },
];

function HelpForm() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [issueType, setIssueType] = useState<IssueType | "">("");
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") ?? "");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState(session?.user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticketNumber, setTicketNumber] = useState("");

  // Update email when session loads
  if (session?.user?.email && !email) {
    setEmail(session.user.email);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!issueType) {
      setError("Please select an issue type.");
      return;
    }
    if (description.length < 20) {
      setError("Please describe your issue in at least 20 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueType,
          orderNumber: orderNumber || undefined,
          description,
          email,
          phone: phone || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit request. Please try again.");
        return;
      }
      setTicketNumber(data.ticketNumber);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-[#E8DDD0] bg-white text-[#1A1A1A] placeholder:text-[#B8A89A] focus:outline-none focus:border-[#4A2942] focus:ring-2 focus:ring-[#4A2942]/10 transition-all text-sm";

  if (ticketNumber) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8DDD0] p-10 text-center space-y-4">
        <div className="text-5xl">💕</div>
        <h2 className="text-xl font-bold text-[#1A1A1A]">We&apos;ve received your request!</h2>
        <div className="inline-block bg-[#FAF7F2] border border-[#E8DDD0] rounded-xl px-6 py-3">
          <p className="text-xs text-[#8C7B6E] mb-1">Your ticket number</p>
          <p className="font-mono font-bold text-[#4A2942] text-lg">{ticketNumber}</p>
        </div>
        <p className="text-sm text-[#8C7B6E]">
          Our team will contact you within <span className="font-semibold text-[#1A1A1A]">24–48 hours</span>.
          Check your inbox for a confirmation email.
        </p>
        {phone && (
          <p className="text-sm text-[#8C7B6E]">
            We&apos;ll also call you at <span className="font-semibold text-[#1A1A1A]">{phone}</span>.
          </p>
        )}
        <div className="pt-2 flex items-center justify-center gap-4">
          <Link href="/" className="text-sm text-[#4A2942] font-semibold hover:underline">
            Back to home
          </Link>
          <Link href="/account/orders" className="text-sm text-[#4A2942] font-semibold hover:underline">
            My orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Issue type */}
      <div>
        <label className="block text-sm font-semibold text-[#1A1A1A] mb-3">What happened?</label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ISSUE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setIssueType(opt.value)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all text-sm font-medium ${
                issueType === opt.value
                  ? "border-[#4A2942] bg-[#4A2942]/5 text-[#4A2942]"
                  : "border-[#E8DDD0] bg-white text-[#1A1A1A] hover:border-[#4A2942]/40"
              }`}
            >
              <span className="text-xl">{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Order number */}
      <div>
        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
          Order number <span className="text-[#8C7B6E] font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="e.g. YG-2025-00001"
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
          Describe the issue <span className="text-red-500">*</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Please tell us what went wrong in detail..."
          required
          minLength={20}
          className={`${inputClass} resize-none`}
        />
        <p className="text-xs text-[#8C7B6E] mt-1">{description.length} / 20 min characters</p>
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          readOnly={!!session?.user?.email}
          className={`${inputClass} ${session?.user?.email ? "bg-[#FAF7F2] cursor-not-allowed" : ""}`}
        />
        {session?.user?.email && (
          <p className="text-xs text-[#8C7B6E] mt-1">Using your account email.</p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
          Phone number <span className="text-[#8C7B6E] font-normal">(so our team can call you)</span>
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
          className={inputClass}
        />
        {session?.user?.email && (
          <p className="text-xs text-[#8C7B6E] mt-1">
            Add your phone so we can call you back faster — optional but recommended.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto sm:min-w-[200px] py-3 px-8 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Submitting…" : "Submit Request →"}
      </button>
    </form>
  );
}

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#4A2942]">We&apos;re here to help 💕</h1>
          <p className="text-[#8C7B6E] mt-2">
            Tell us what went wrong — our team will reach out to you personally.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8DDD0] p-6 sm:p-8">
          <Suspense fallback={
            <div className="space-y-4 animate-pulse">
              <div className="h-8 bg-[#F5F0EB] rounded-lg w-1/3" />
              <div className="grid grid-cols-2 gap-2">
                {[1,2,3,4,5].map((i) => <div key={i} className="h-12 bg-[#F5F0EB] rounded-xl" />)}
              </div>
            </div>
          }>
            <HelpForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
