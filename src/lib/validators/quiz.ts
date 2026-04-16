import { z } from "zod";
import { SkinType, SkinConcern, BudgetRange, AgeRange } from "@prisma/client";

export const QuizAnswersSchema = z.object({
  skinType: z.nativeEnum(SkinType),
  ageRange: z.nativeEnum(AgeRange),
  skinConcerns: z.array(z.nativeEnum(SkinConcern)).min(1, "Select at least one concern"),
  goals: z.array(z.string()).min(1, "Select at least one goal"),
  allergies: z.array(z.string()),
  routineExperience: z.string(),
  texturePreferences: z.array(z.string()),
  budget: z.nativeEnum(BudgetRange),
  sessionId: z.string().optional(),
});

export type QuizAnswersInput = z.infer<typeof QuizAnswersSchema>;
