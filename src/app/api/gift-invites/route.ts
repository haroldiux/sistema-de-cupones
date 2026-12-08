import { NextResponse } from 'next/server';
import { giftInviteService } from '@/application/gift-invite-service';
import type { CardTheme } from '@/domain/types';
import { giftInviteRepository } from '@/infrastructure/repositories/gift-invite-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    const invites = giftInviteRepository.listAll();
    return NextResponse.json({ invites });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as {
      tierName?: string;
      theme?: CardTheme;
      faceValue?: number;
      salePrice?: number;
      senderName?: string | null;
      recipientName?: string | null;
      giftMessage?: string | null;
    };

    const invite = giftInviteService.createInvite({
      tierName: body.tierName ?? 'Gift Card Ceci Beauty Studio',
      theme: body.theme ?? 'obsidian-gold',
      faceValue: Number(body.faceValue),
      salePrice: Number(body.salePrice),
      senderName: body.senderName ?? null,
      recipientName: body.recipientName ?? null,
      giftMessage: body.giftMessage ?? null,
      createdBy: admin.userId,
    });

    return NextResponse.json({ invite }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
