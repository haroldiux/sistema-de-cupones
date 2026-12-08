import { NextResponse } from 'next/server';
import { giftCardService } from '@/application/gift-card-service';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const code = url.searchParams.get('code') ?? '';
    const giftCard = giftCardService.lookupByCode(code);
    return NextResponse.json({ giftCard });
  } catch (err) {
    return handleApiError(err);
  }
}
