import { NextRequest } from 'next/server';
import { withAuth, createApiResponse, createErrorResponse } from '@/lib/api';
import { generateQuiz } from '@/lib/gemini';
import { quizSchema, quizResultSchema } from '@/lib/validators';
import { prisma } from '@/lib/prisma';
import type { User } from '@prisma/client';

export async function POST(req: NextRequest) {
  return withAuth(req, async (request, user: User) => {
    try {
      const body = await request.json();

      // Check if this is saving a result or generating
      if (body.action === 'save') {
        const data = quizResultSchema.parse(body);
        const result = await prisma.quizResult.create({
          data: {
            userId: user.id,
            topic: data.topic,
            difficulty: data.difficulty,
            totalQ: data.totalQ,
            correctQ: data.correctQ,
            score: data.score,
            timeTaken: data.timeTaken,
            questions: data.questions
              ? {
                  create: data.questions.map((q) => ({
                    question: q.question,
                    options: JSON.stringify(q.options),
                    correctIndex: q.correctIndex,
                    userAnswer: q.userAnswer,
                    isCorrect: q.isCorrect,
                  })),
                }
              : undefined,
          },
        });

        // Update learning progress score
        const progressScore = data.score;
        const existingProgress = await prisma.learningProgress.findFirst({
          where: { userId: user.id, topic: data.topic },
        });

        if (existingProgress) {
          const newScore = (existingProgress.score + progressScore) / 2;
          await prisma.learningProgress.update({
            where: { id: existingProgress.id },
            data: {
              score: newScore,
              status: newScore >= 80 ? 'completed' : 'in_progress',
            },
          });
        }

        return createApiResponse({ id: result.id, score: data.score });
      }

      // Generate quiz
      const data = quizSchema.parse(body);
      const questions = await generateQuiz(data.topic, data.difficulty, data.count);
      return createApiResponse({ questions, topic: data.topic, difficulty: data.difficulty });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'ZodError') {
        return createErrorResponse(`Validation error: ${error.message}`);
      }
      console.error('Quiz API error:', error);
      return createErrorResponse('Failed to generate quiz', 500);
    }
  });
}

export async function GET(req: NextRequest) {
  return withAuth(req, async (_request, user: User) => {
    const results = await prisma.quizResult.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return createApiResponse(results);
  });
}
