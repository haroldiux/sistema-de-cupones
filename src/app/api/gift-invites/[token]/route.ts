import { NextResponse } from 'next/server';
import { giftInviteService } from '@/application/gift-invite-service';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
): Promise<NextResponse> {
  try {
    const { token } = await context.params;
    const invite = giftInviteService.getPublicInvite(token);
    return NextResponse.json({ invite });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ token: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { token } = await context.params;
    const invite = giftInviteService.cancelInvite(token);
    return NextResponse.json({ invite });
  } catch (err) {
    return handleApiError(err);
  }
}
