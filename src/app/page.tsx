import { Navbar } from '@/components/Navbar';
import { StorefrontShowcase } from '@/components/StorefrontShowcase';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSessionUser();
  const services = serviceRepository.listActive();

  return (
    <div className="min-h-screen">
      <Navbar
        user={session ? { fullName: session.fullName, role: session.role } : null}
        activePath="/"
      />
      <StorefrontShowcase
        services={services}
        user={session ? { fullName: session.fullName, role: session.role } : null}
      />
    </div>
  );
}
