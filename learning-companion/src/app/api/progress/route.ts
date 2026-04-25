import { NextRequest } from 'next/server';
import { withAuth, createApiResponse } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { getRecommendations } from '@/lib/gemini';
import type { User } from '@prisma/client';
import type { LearningLevel } from '@/types';

export async function GET(req: NextRequest) {
  return withAuth(req, async (_request, user: User) => {
    const [progress, quizResults, streak] = await Promise.all([
      prisma.learningProgress.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.quizResult.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.learningStreak.findUnique({ where: { userId: user.id } }),
    ]);

    const completedTopics = progress.filter((p) => p.status === 'completed').map((p) => p.topic);
    const weakTopics = progress
      .filter((p) => p.score < 60 && p.status !== 'not_started')
      .map((p) => p.topic);

    const averageScore =
      quizResults.length > 0
        ? quizResults.reduce((acc, r) => acc + r.score, 0) / quizResults.length
        : 0;

    const recommendations = await getRecommendations(
      weakTopics,
      completedTopics,
      user.learningLevel as LearningLevel
    );

    return createApiResponse({
      totalTopics: progress.length,
      completedTopics: completedTopics.length,
      averageScore: Math.round(averageScore),
      streak: streak
        ? {
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastActiveAt: streak.lastActiveAt,
          }
        : { currentStreak: 0, longestStreak: 0, lastActiveAt: new Date() },
      recentProgress: progress.slice(0, 10),
      weakTopics,
      recommendations,
      quizHistory: quizResults.slice(0, 10),
    });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(req, async (request, user: User) => {
    const body = await request.json();
    const { topic, subtopic, score, status } = body;

    const existing = await prisma.learningProgress.findFirst({
      where: { userId: user.id, topic },
    });

    if (existing) {
      const updated = await prisma.learningProgress.update({
        where: { id: existing.id },
        data: {
          score: score !== undefined ? (existing.score + score) / 2 : existing.score,
          status: status ?? existing.status,
          subtopic: subtopic ?? existing.subtopic,
          updatedAt: new Date(),
        },
      });
      return createApiResponse(updated);
    }

    const created = await prisma.learningProgress.create({
      data: { userId: user.id, topic, subtopic, score: score ?? 0, status: status ?? 'in_progress' },
    });
    return createApiResponse(created);
  });
}
