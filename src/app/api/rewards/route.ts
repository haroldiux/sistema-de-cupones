import { NextResponse } from 'next/server';
import { ValidationError } from '@/domain/errors';
import type { RewardItemType } from '@/domain/types';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_REWARD_TYPES: RewardItemType[] = ['SERVICE', 'CREDIT', 'PERK'];

export async function GET(): Promise<NextResponse> {
  try {
    const rewardItems = configRepository.listRewardItems();
    const session = await getSessionUser();
    const redemptions = session
      ? session.role === 'ADMIN'
        ? configRepository.listAllRedemptions()
        : configRepository.listRedemptionsByUser(session.userId)
      : [];

    return NextResponse.json({ rewardItems, redemptions });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      pointsCost?: number;
      rewardType?: RewardItemType;
      creditValue?: number;
      category?: string | null;
    };

    const name = body.name?.trim() ?? '';
    const pointsCost = Math.round(Number(body.pointsCost));
    const rewardType: RewardItemType =
      body.rewardType && VALID_REWARD_TYPES.includes(body.rewardType)
        ? body.rewardType
        : 'SERVICE';
    const creditValue = Number(body.creditValue ?? 0);

    if (!name) {
      throw new ValidationError('El nombre del premio es obligatorio.');
    }
    if (!Number.isFinite(pointsCost) || pointsCost <= 0) {
      throw new ValidationError('El costo en puntos debe ser mayor a 0.');
    }
    if (!Number.isFinite(creditValue) || creditValue < 0) {
      throw new ValidationError('El valor de crédito no puede ser negativo.');
    }

    const rewardItem = configRepository.createRewardItem({
      name,
      description: body.description ?? null,
      pointsCost,
      rewardType,
      creditValue,
      category: body.category ?? null,
    });

    return NextResponse.json({ rewardItem }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
