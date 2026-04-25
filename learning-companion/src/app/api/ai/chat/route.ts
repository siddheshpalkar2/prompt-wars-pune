import { NextRequest } from 'next/server';
import { withAuth, createApiResponse, createErrorResponse } from '@/lib/api';
import { explainTopic } from '@/lib/gemini';
import { chatSchema } from '@/lib/validators';
import { prisma } from '@/lib/prisma';
import type { User } from '@prisma/client';
import type { LearningLevel } from '@/types';

export async function POST(req: NextRequest) {
  return withAuth(req, async (request, user: User) => {
    try {
      const body = await request.json();
      const data = chatSchema.parse(body);

      const response = await explainTopic(
        data.message,
        user.learningLevel as LearningLevel,
        `Topic context: ${data.topic}`,
        data.history
      );

      // Track learning interaction
      const existing = await prisma.learningProgress.findFirst({
        where: { userId: user.id, topic: data.topic },
      });

      if (existing) {
        await prisma.learningProgress.update({
          where: { id: existing.id },
          data: {
            interactions: { increment: 1 },
            status: existing.status === 'not_started' ? 'in_progress' : existing.status,
            updatedAt: new Date(),
          },
        });
      } else {
        await prisma.learningProgress.create({
          data: {
            userId: user.id,
            topic: data.topic,
            status: 'in_progress',
            interactions: 1,
            score: 0,
          },
        });
      }

      return createApiResponse({ response });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'ZodError') {
        return createErrorResponse(`Validation error: ${error.message}`);
      }
      console.error('Chat API error:', error);
      return createErrorResponse('Failed to get AI response', 500);
    }
  });
}
