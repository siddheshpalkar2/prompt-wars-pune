import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(50).trim(),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(100),
  learningLevel: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

export const chatSchema = z.object({
  message: z.string().min(1).max(2000).trim(),
  topic: z.string().min(1).max(200).trim(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
        timestamp: z.string(),
      })
    )
    .optional()
    .default([]),
});

export const quizSchema = z.object({
  topic: z.string().min(1).max(200).trim(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  count: z.number().int().min(3).max(15).default(5),
});

export const progressSchema = z.object({
  topic: z.string().min(1).max(200).trim(),
  subtopic: z.string().max(200).optional(),
  score: z.number().min(0).max(100),
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
});

export const quizResultSchema = z.object({
  topic: z.string().min(1).max(200).trim(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  totalQ: z.number().int().min(1),
  correctQ: z.number().int().min(0),
  score: z.number().min(0).max(100),
  timeTaken: z.number().int().min(0),
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()),
        correctIndex: z.number().int(),
        userAnswer: z.number().int().optional(),
        isCorrect: z.boolean(),
      })
    )
    .optional(),
});
