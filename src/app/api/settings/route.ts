import { NextResponse } from 'next/server';
import { ValidationError } from '@/domain/errors';
import type { RewardTier } from '@/domain/types';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const settings = configRepository.getSettings();
    const packs = configRepository.listPacks();
    const rewardItems = configRepository.listRewardItems();
    return NextResponse.json({ settings, packs, rewardItems });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const body = (await request.json()) as {
      pointsPerBs?: number;
      whatsapp?: string;
      address?: string;
      rewardTiers?: RewardTier[];
    };

    if (
      body.pointsPerBs !== undefined &&
      (!Number.isFinite(Number(body.pointsPerBs)) || Number(body.pointsPerBs) <= 0)
    ) {
      throw new ValidationError(
        'La tasa de acumulación de puntos debe ser mayor a 0.',
      );
    }

    if (body.rewardTiers !== undefined) {
      if (!Array.isArray(body.rewardTiers) || body.rewardTiers.length === 0) {
        throw new ValidationError('Debe haber al menos un nivel del club.');
      }
      for (const tier of body.rewardTiers) {
        if (!tier.name?.trim()) {
          throw new ValidationError('Todos los niveles deben tener un nombre.');
        }
        if (!Number.isFinite(Number(tier.minPoints)) || Number(tier.minPoints) < 0) {
          throw new ValidationError(
            'Los puntos mínimos de cada nivel no pueden ser negativos.',
          );
        }
      }
    }

    const settings = configRepository.updateSettings({
      pointsPerBs:
        body.pointsPerBs !== undefined ? Number(body.pointsPerBs) : undefined,
      whatsapp: body.whatsapp,
      address: body.address,
      rewardTiers: body.rewardTiers,
    });

    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
