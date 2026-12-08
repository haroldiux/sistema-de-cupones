import { NextResponse } from 'next/server';
import { giftCardService } from '@/application/gift-card-service';
import type { CardTheme } from '@/domain/types';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { handleApiError, requireAdmin, requireSession } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const session = await requireSession();
    const cards =
      session.role === 'ADMIN'
        ? giftCardRepository.listAll()
        : giftCardRepository.listByUserId(session.userId);
    return NextResponse.json({ giftCards: cards });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as {
      userId?: string;
      tierName?: string;
      theme?: CardTheme;
      faceValue?: number;
      salePrice?: number;
      giftMessage?: string | null;
      recipientName?: string | null;
    };

    const card = giftCardService.issueGiftCard({
      userId: body.userId ?? '',
      tierName: body.tierName ?? 'Gift Card Ceci Beauty Studio',
      theme: body.theme ?? 'obsidian-gold',
      faceValue: Number(body.faceValue),
      salePrice: Number(body.salePrice),
      giftMessage: body.giftMessage ?? null,
      recipientName: body.recipientName ?? null,
      performedBy: admin.userId,
    });

    return NextResponse.json({ giftCard: card }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
