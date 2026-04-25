import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSession } from '@/lib/auth';
import { registerSchema } from '@/lib/validators';
import { createApiResponse, createErrorResponse } from '@/lib/api';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return createErrorResponse('An account with this email already exists', 409);
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        learningLevel: data.learningLevel,
        streak: { create: {} },
      },
    });

    const token = await createSession(user.id);

    const response = createApiResponse({
      user: { id: user.id, name: user.name, email: user.email, learningLevel: user.learningLevel },
      token,
    }, 201);

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return createErrorResponse(`Validation error: ${error.message}`);
    }
    console.error('Register error:', error);
    return createErrorResponse('Registration failed', 500);
  }
}
