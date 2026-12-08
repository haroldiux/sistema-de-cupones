import { NextResponse } from 'next/server';
import { giftCardService } from '@/application/gift-card-service';
import type { GiftCardStatus } from '@/domain/types';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = (await request.json()) as { status?: GiftCardStatus };
    const giftCard = giftCardService.updateStatus(
      id,
      body.status ?? 'ACTIVE',
    );
    return NextResponse.json({ giftCard });
  } catch (err) {
    return handleApiError(err);
  }
}
