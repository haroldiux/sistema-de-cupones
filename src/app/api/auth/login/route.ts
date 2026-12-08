import { NextResponse } from 'next/server';
import { authService } from '@/application/auth-service';
import { setSessionCookie } from '@/infrastructure/auth/crypto';
import { handleApiError } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const user = authService.login(body.username ?? '', body.password ?? '');

    await setSessionCookie({
      userId: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    });

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
