import { Navbar } from '@/components/Navbar';
import { StorefrontShowcase } from '@/components/StorefrontShowcase';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSessionUser();
  const services = serviceRepository.listActive();
  const packs = configRepository.listPacks();
  const rewardItems = configRepository.listRewardItems();
  const settings = configRepository.getSettings();

  return (
    <div className="min-h-screen">
      <Navbar
        user={session ? { fullName: session.fullName, role: session.role } : null}
        activePath="/"
      />
      <StorefrontShowcase
        services={services}
        packs={packs}
        rewardItems={rewardItems}
        settings={settings}
        user={session ? { fullName: session.fullName, role: session.role } : null}
      />
    </div>
  );
}
