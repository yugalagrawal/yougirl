"use client";

import { useRouter, useParams } from "next/navigation";
import { useQuizStore } from "@/stores/quizStore";
import { QUIZ_QUESTIONS } from "@/lib/quiz-engine";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export default function QuizStepPage() {
  const params = useParams();
  const router = useRouter();
  const step = Number(params.step);

  const { answers, setAnswer, submitQuiz, isSubmitting, totalSteps } = useQuizStore();

  const question = QUIZ_QUESTIONS.find((q) => q.step === step);

  useEffect(() => {
    if (!question) router.replace("/quiz");
  }, [question, router]);

  if (!question) return null;

  const currentAnswer = answers[question.id as keyof typeof answers];

  const isAnswered =
    question.type === "multi"
      ? Array.isArray(currentAnswer) && currentAnswer.length > 0
      : !!currentAnswer;

  const handleSelect = (value: string) => {
    if (question.type === "multi") {
      const current = (currentAnswer as string[]) ?? [];
      if (value === "none") {
        setAnswer(question.id, ["none"]);
        return;
      }
      const filtered = current.filter((v) => v !== "none");
      if (filtered.includes(value)) {
        setAnswer(question.id, filtered.filter((v) => v !== value));
      } else {
        setAnswer(question.id, [...filtered, value]);
      }
    } else {
      setAnswer(question.id, value);
    }
  };

  const isSelected = (value: string) => {
    if (question.type === "multi") {
      return Array.isArray(currentAnswer) && currentAnswer.includes(value);
    }
    return currentAnswer === value;
  };

  const handleNext = async () => {
    if (step === totalSteps) {
      try {
        await submitQuiz();
        router.push("/quiz/results");
      } catch {
        // error already in store
      }
    } else {
      router.push(`/quiz/${step + 1}`);
    }
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-taupe">Step {step} of {totalSteps}</span>
          <span className="text-sm text-plum font-medium">{Math.round(progress)}% done</span>
        </div>
        <div className="h-2 bg-sand rounded-full overflow-hidden">
          <div
            className="h-full bg-plum rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <h2 className="font-display text-2xl sm:text-3xl text-charcoal mb-2">
          {question.text}
        </h2>
        {question.subtitle && (
          <p className="text-taupe">{question.subtitle}</p>
        )}
        {question.type === "multi" && (
          <p className="text-sm text-taupe/70 mt-1">Select all that apply</p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
        {question.options.map((option) => {
          const selected = isSelected(option.value);
          return (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={cn(
                "text-left p-4 rounded-2xl border-2 transition-all duration-200 hover:border-plum/50",
                selected
                  ? "border-plum bg-blush/50"
                  : "border-sand bg-white hover:bg-cream"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center transition-colors",
                  selected ? "border-plum bg-plum" : "border-sand"
                )}>
                  {selected && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <div>
                  <p className={cn("font-medium text-sm", selected ? "text-plum" : "text-charcoal")}>
                    {option.label}
                  </p>
                  {"description" in option && option.description && (
                    <p className="text-xs text-taupe mt-0.5">{option.description}</p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push(step > 1 ? `/quiz/${step - 1}` : "/quiz")}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        <Button
          onClick={handleNext}
          disabled={!isAnswered || isSubmitting}
          loading={isSubmitting}
          size="lg"
        >
          {step === totalSteps ? (
            <>
              <Sparkles className="w-4 h-4" />
              {isSubmitting ? "Finding your matches..." : "See My Matches"}
            </>
          ) : (
            <>
              Next
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
