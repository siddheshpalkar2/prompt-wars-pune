import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken, deleteSession } from '@/lib/auth';
import { createApiResponse, createErrorResponse } from '@/lib/api';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('auth-token')?.value ?? req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return createErrorResponse('Not authenticated', 401);

  const user = await getUserFromToken(token);
  if (!user) return createErrorResponse('Session expired', 401);

  return createApiResponse({
    id: user.id,
    name: user.name,
    email: user.email,
    learningLevel: user.learningLevel,
  });
}

export async function DELETE(req: NextRequest) {
  const token = req.cookies.get('auth-token')?.value ?? req.headers.get('authorization')?.replace('Bearer ', '');
  if (token) await deleteSession(token);

  const response = createApiResponse({ message: 'Logged out' });
  response.cookies.delete('auth-token');
  return response;
}
