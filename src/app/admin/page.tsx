import { redirect } from 'next/navigation';
import { dashboardService } from '@/application/dashboard-service';
import { AdminDashboard } from '@/components/AdminDashboard';
import { Navbar } from '@/components/Navbar';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { giftInviteRepository } from '@/infrastructure/repositories/gift-invite-repository';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }
  if (session.role !== 'ADMIN') {
    redirect('/mi-tarjeta');
  }

  const stats = dashboardService.getStats();
  const cards = giftCardRepository.listAll();
  const clients = userRepository.listClients();
  const services = serviceRepository.listActive();
  const invites = giftInviteRepository.listAll();
  const packs = configRepository.listPacks(true);
  const rewardItems = configRepository.listRewardItems(true);
  const redemptions = configRepository.listAllRedemptions();
  const settings = configRepository.getSettings();

  return (
    <div className="min-h-screen">
      <Navbar
        user={{ fullName: session.fullName, role: session.role }}
        activePath="/admin"
      />
      <AdminDashboard
        initialStats={stats}
        initialCards={cards}
        initialClients={clients}
        initialServices={services}
        initialInvites={invites}
        initialPacks={packs}
        initialRewardItems={rewardItems}
        initialRedemptions={redemptions}
        initialSettings={settings}
      />
    </div>
  );
}
