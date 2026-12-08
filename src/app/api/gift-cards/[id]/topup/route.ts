import { NextResponse } from 'next/server';
import { giftCardService } from '@/application/gift-card-service';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = (await request.json()) as {
      faceValue?: number;
      salePrice?: number;
      notes?: string | null;
    };

    const giftCard = giftCardService.topUpGiftCard({
      giftCardId: id,
      faceValue: Number(body.faceValue),
      salePrice: Number(body.salePrice),
      notes: body.notes ?? null,
      performedBy: admin.userId,
    });

    return NextResponse.json({ giftCard });
  } catch (err) {
    return handleApiError(err);
  }
}
