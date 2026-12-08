import { redirect } from 'next/navigation';
import { ClientPortal } from '@/components/ClientPortal';
import { Navbar } from '@/components/Navbar';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function MiTarjetaPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }
  if (session.role === 'ADMIN') {
    redirect('/admin');
  }

  const user = userRepository.findById(session.userId);
  if (!user) {
    redirect('/login');
  }

  const cards = giftCardRepository.listByUserId(user.id);
  const services = serviceRepository.listActive();
  const settings = configRepository.getSettings();
  const rewardItems = configRepository.listRewardItems();
  const redemptions = configRepository.listRedemptionsByUser(user.id);

  return (
    <div className="min-h-screen">
      <Navbar
        user={{ fullName: user.fullName, role: user.role }}
        activePath="/mi-tarjeta"
      />
      <ClientPortal
        user={user}
        cards={cards}
        services={services}
        settings={settings}
        rewardItems={rewardItems}
        initialRedemptions={redemptions}
      />
    </div>
  );
}
