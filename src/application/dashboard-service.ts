import { roundMoney } from '@/domain/card-utils';
import type { DashboardStats } from '@/domain/types';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { giftInviteRepository } from '@/infrastructure/repositories/gift-invite-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const dashboardService = {
  getStats(): DashboardStats {
    const aggregates = giftCardRepository.getAggregates();
    const pendingInvites = giftInviteRepository.getPendingTotals();
    const totalClientsCount = userRepository.countClients();
    const recentTransactions = giftCardRepository.listRecentTransactions(15);

    return {
      totalCollected: roundMoney(
        aggregates.totalCollected + pendingInvites.totalSalePrice,
      ),
      totalFaceValueIssued: roundMoney(
        aggregates.totalFaceValueIssued + pendingInvites.totalFaceValue,
      ),
      activeBalanceLiability: roundMoney(
        aggregates.activeBalanceLiability + pendingInvites.totalFaceValue,
      ),
      totalRedeemed: aggregates.totalRedeemed,
      activeCardsCount: aggregates.activeCardsCount,
      totalCardsCount: aggregates.totalCardsCount,
      totalClientsCount,
      pendingInvitesCount: pendingInvites.count,
      recentTransactions,
    };
  },
};
