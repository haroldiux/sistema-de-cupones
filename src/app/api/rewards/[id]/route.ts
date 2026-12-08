import { NextResponse } from 'next/server';
import { NotFoundError, ValidationError } from '@/domain/errors';
import type { RewardItemType } from '@/domain/types';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_REWARD_TYPES: RewardItemType[] = ['SERVICE', 'CREDIT', 'PERK'];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      pointsCost?: number;
      rewardType?: RewardItemType;
      creditValue?: number;
      category?: string | null;
      active?: boolean;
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

    const updated = configRepository.updateRewardItem(id, {
      name,
      description: body.description ?? null,
      pointsCost,
      rewardType,
      creditValue: Number.isFinite(creditValue) && creditValue >= 0 ? creditValue : 0,
      category: body.category ?? null,
      active: body.active,
    });

    if (!updated) {
      throw new NotFoundError('Premio no encontrado.');
    }

    return NextResponse.json({ rewardItem: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const removed = configRepository.deleteRewardItem(id);
    if (!removed) {
      throw new NotFoundError('Premio no encontrado.');
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
