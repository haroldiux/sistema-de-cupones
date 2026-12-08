import { generateVoucherCode } from '@/domain/card-utils';
import { NotFoundError, ValidationError } from '@/domain/errors';
import type { RewardRedemption } from '@/domain/types';
import { withTransaction } from '@/infrastructure/db/database';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const rewardService = {
  redeemRewardItem(input: {
    userId: string;
    rewardItemId: string;
    notes?: string | null;
  }): { redemption: RewardRedemption; remainingPoints: number } {
    return withTransaction((db) => {
      const user = userRepository.findById(input.userId, db);
      if (!user) {
        throw new NotFoundError('Cliente no encontrado.');
      }

      const item = configRepository.findRewardItemById(input.rewardItemId, db);
      if (!item || !item.active) {
        throw new NotFoundError('Este premio no está disponible actualmente.');
      }

      if (user.rewardPoints < item.pointsCost) {
        throw new ValidationError(
          `Te faltan ${item.pointsCost - user.rewardPoints} puntos para canjear "${item.name}".`,
        );
      }

      const deducted = userRepository.deductRewardPoints(
        user.id,
        item.pointsCost,
        db,
      );
      if (!deducted) {
        throw new ValidationError('No cuentas con puntos suficientes para este canje.');
      }

      let voucherCode = generateVoucherCode();
      while (configRepository.findRedemptionByCode(voucherCode, db)) {
        voucherCode = generateVoucherCode();
      }

      const redemption = configRepository.createRedemption(
        {
          userId: user.id,
          rewardItemId: item.id,
          rewardName: item.name,
          pointsSpent: item.pointsCost,
          voucherCode,
          notes: input.notes?.trim() || null,
        },
        db,
      );

      return {
        redemption,
        remainingPoints: user.rewardPoints - item.pointsCost,
      };
    });
  },
};
