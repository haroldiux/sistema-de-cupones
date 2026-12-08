import { NextResponse } from 'next/server';
import { giftInviteService } from '@/application/gift-invite-service';
import { setSessionCookie } from '@/infrastructure/auth/crypto';
import { handleApiError } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
): Promise<NextResponse> {
  try {
    const { token } = await context.params;
    const body = (await request.json()) as {
      fullName?: string;
      username?: string;
      phone?: string | null;
      password?: string;
    };

    const result = giftInviteService.claimInvite({
      token,
      fullName: body.fullName ?? '',
      username: body.username ?? '',
      phone: body.phone ?? null,
      password: body.password ?? '',
    });

    await setSessionCookie({
      userId: result.user.id,
      username: result.user.username,
      fullName: result.user.fullName,
      role: result.user.role,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
