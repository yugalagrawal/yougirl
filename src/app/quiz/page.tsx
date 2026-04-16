"use client";

import { useRouter } from "next/navigation";
import { useQuizStore } from "@/stores/quizStore";
import { Button } from "@/components/ui/Button";
import { Sparkles, Clock, CheckCircle } from "lucide-react";

export default function QuizIntroPage() {
  const router = useRouter();
  const reset = useQuizStore((s) => s.reset);

  const handleStart = () => {
    reset();
    router.push("/quiz/1");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-xl w-full text-center">
        {/* Icon */}
        <div className="w-20 h-20 bg-blush rounded-full flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-9 h-9 text-plum" />
        </div>

        <h1 className="font-display text-4xl text-charcoal mb-4">
          Find Your Perfect Routine
        </h1>
        <p className="text-taupe text-lg leading-relaxed mb-8">
          Answer 8 quick questions about your skin and we&apos;ll recommend the exact
          products your skin needs — personalised just for you.
        </p>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: Clock, label: "2 min quiz" },
            { icon: CheckCircle, label: "Personalised picks" },
            { icon: Sparkles, label: "Expert formulas" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="bg-cream rounded-2xl p-4 border border-sand">
              <Icon className="w-5 h-5 text-plum mx-auto mb-2" />
              <p className="text-xs text-taupe">{label}</p>
            </div>
          ))}
        </div>

        <Button size="lg" className="w-full sm:w-auto px-12" onClick={handleStart}>
          <Sparkles className="w-5 h-5" />
          Start the Skin Quiz
        </Button>
        <p className="text-sm text-taupe mt-4">No account needed</p>
      </div>
    </div>
  );
}
