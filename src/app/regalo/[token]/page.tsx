import { getAllowedCategoryForTheme } from '@/config/brand';
import { giftInviteRepository } from '@/infrastructure/repositories/gift-invite-repository';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { GiftClaimView } from '@/components/GiftClaimView';
import { Navbar } from '@/components/Navbar';
import type { PublicGiftInvite } from '@/domain/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function RegaloTokenPage(props: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await props.params;
  const session = await getSessionUser();
  const found = giftInviteRepository.findByToken(token);

  const publicInvite: PublicGiftInvite | null = found
    ? {
        token: found.token,
        tierName: found.tierName,
        theme: found.theme,
        allowedCategory:
          found.allowedCategory ?? getAllowedCategoryForTheme(found.theme),
        faceValue: found.faceValue,
        senderName: found.senderName,
        recipientName: found.recipientName,
        giftMessage: found.giftMessage,
        status: found.status,
      }
    : null;

  return (
    <div className="min-h-screen">
      <Navbar
        user={
          session ? { fullName: session.fullName, role: session.role } : null
        }
      />
      <GiftClaimView invite={publicInvite} />
    </div>
  );
}
