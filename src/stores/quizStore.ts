"use client";

import { create } from "zustand";
import { QUIZ_QUESTIONS, scoreProducts } from "@/lib/quiz-engine";
import { QuizAnswersSchema } from "@/lib/validators/quiz";
import { products } from "@/lib/catalog";

export interface QuizAnswers {
  skinType?: string;
  ageRange?: string;
  skinConcerns?: string[];
  goals?: string[];
  allergies?: string[];
  routineExperience?: string;
  texturePreferences?: string[];
  budget?: string;
}

export interface QuizRecommendation {
  id: string;
  rank: number;
  score: number;
  reasons: string[];
  product: {
    id: string;
    name: string;
    slug: string;
    tagline: string;
    price: number;
    images: { url: string; altText?: string | null }[];
    category: { name: string; slug: string };
    skinConcerns: { concern: string }[];
  };
}

interface QuizStore {
  currentStep: number;
  answers: QuizAnswers;
  quizResponseId: string | null;
  recommendations: QuizRecommendation[];
  isSubmitting: boolean;
  error: string | null;

  setAnswer: (questionId: string, value: string | string[]) => void;
  nextStep: () => void;
  prevStep: () => void;
  submitQuiz: () => Promise<void>;
  reset: () => void;
  totalSteps: number;
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  currentStep: 1,
  answers: {},
  quizResponseId: null,
  recommendations: [],
  isSubmitting: false,
  error: null,
  totalSteps: QUIZ_QUESTIONS.length,

  setAnswer: (questionId, value) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: value },
    })),

  nextStep: () =>
    set((state) => ({
      currentStep: Math.min(state.currentStep + 1, QUIZ_QUESTIONS.length),
    })),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(state.currentStep - 1, 1),
    })),

  submitQuiz: async () => {
    const { answers } = get();
    set({ isSubmitting: true, error: null });

    try {
      // Sample site: scoring runs entirely in the browser against the static catalog.
      const parsed = QuizAnswersSchema.parse({
        skinType: answers.skinType,
        ageRange: answers.ageRange,
        skinConcerns: answers.skinConcerns ?? [],
        goals: answers.goals ?? [],
        allergies: (answers.allergies ?? []).filter((a) => a !== "none"),
        routineExperience: answers.routineExperience ?? "none",
        texturePreferences: answers.texturePreferences ?? [],
        budget: answers.budget ?? "RANGE_500_1000",
      });
      await new Promise((r) => setTimeout(r, 900)); // let the "analysing" state show
      const scored = scoreProducts(parsed, products);
      const recommendations = scored.map((s) => ({
        id: s.productId,
        rank: s.rank,
        score: s.score,
        reasons: s.reasons,
        product: products.find((p) => p.id === s.productId)!,
      })) as unknown as QuizRecommendation[];
      set({
        quizResponseId: crypto.randomUUID(),
        recommendations,
        isSubmitting: false,
      });
    } catch (err) {
      set({
        error: "Something went wrong. Please try again.",
        isSubmitting: false,
      });
      throw err;
    }
  },

  reset: () =>
    set({
      currentStep: 1,
      answers: {},
      quizResponseId: null,
      recommendations: [],
      error: null,
    }),
}));
