import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import type { User } from '@prisma/client';

export type AuthenticatedRequest = NextRequest & { user: User };

export function createApiResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function createErrorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function withAuth(
  req: NextRequest,
  handler: (req: NextRequest, user: User) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const authHeader = req.headers.get('authorization');
    const cookieToken = req.cookies.get('auth-token')?.value;
    const token = authHeader?.replace('Bearer ', '') ?? cookieToken;

    if (!token) {
      return createErrorResponse('Unauthorized', 401);
    }

    const user = await getUserFromToken(token);
    if (!user) {
      return createErrorResponse('Invalid or expired session', 401);
    }

    return handler(req, user);
  } catch (error) {
    console.error('Auth middleware error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

export function withValidation<T>(
  schema: { parse: (data: unknown) => T },
  handler: (data: T) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      const body = await req.json();
      const data = schema.parse(body);
      return handler(data);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'ZodError') {
        return createErrorResponse(`Validation error: ${error.message}`);
      }
      return createErrorResponse('Invalid request body');
    }
  };
}
