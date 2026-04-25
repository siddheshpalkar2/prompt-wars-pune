import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createSession } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { createApiResponse, createErrorResponse } from '@/lib/api';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user) {
      return createErrorResponse('Invalid email or password', 401);
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      return createErrorResponse('Invalid email or password', 401);
    }

    const token = await createSession(user.id);

    // Update streak
    await updateStreak(user.id);

    const response = createApiResponse({
      user: { id: user.id, name: user.name, email: user.email, learningLevel: user.learningLevel },
      token,
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse(`Validation error: ${error.message}`);
    }
    console.error('Login error:', error);
    return createErrorResponse('Login failed', 500);
  }
}

async function updateStreak(userId: string) {
  const streak = await prisma.learningStreak.findUnique({ where: { userId } });
  if (!streak) return;

  const lastActive = new Date(streak.lastActiveAt);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

  let newStreak = streak.currentStreak;
  if (diffDays === 1) {
    newStreak += 1;
  } else if (diffDays > 1) {
    newStreak = 1;
  }

  await prisma.learningStreak.update({
    where: { userId },
    data: {
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, streak.longestStreak),
      lastActiveAt: now,
    },
  });
}
