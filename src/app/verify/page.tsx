import Link from "next/link";

export default function VerifyPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <Link href="/" className="inline-block">
          <span className="font-display text-3xl text-[#4A2942] font-bold tracking-tight">YouGirl</span>
          <div className="text-[10px] text-[#8C7B6E] tracking-widest uppercase mt-0.5">Organic Skincare</div>
        </Link>

        <div className="mt-10 bg-white rounded-2xl shadow-sm border border-[#E8DDD0] p-10 space-y-4">
          <div className="text-5xl">✉️</div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Check your inbox</h1>
          <p className="text-[#8C7B6E] text-sm leading-relaxed">
            We sent you a magic sign-in link. It expires in <span className="font-semibold text-[#1A1A1A]">24 hours</span>.
          </p>
          <p className="text-[#8C7B6E] text-xs">
            Didn&apos;t receive it? Check your spam folder or try again.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-block text-sm text-[#4A2942] font-semibold hover:underline"
            >
              ← Back to login
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
