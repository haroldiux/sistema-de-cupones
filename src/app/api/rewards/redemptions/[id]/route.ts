import { NextResponse } from 'next/server';
import { NotFoundError, ValidationError } from '@/domain/errors';
import type { RewardRedemptionStatus } from '@/domain/types';
import { configRepository } from '@/infrastructure/repositories/config-repository';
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
    const body = (await request.json()) as { status?: RewardRedemptionStatus };
    if (body.status !== 'PENDING' && body.status !== 'DELIVERED') {
      throw new ValidationError('Estado de canje no válido.');
    }

    const updated = configRepository.updateRedemptionStatus(id, body.status);
    if (!updated) {
      throw new NotFoundError('Canje no encontrado.');
    }

    return NextResponse.json({ redemption: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
