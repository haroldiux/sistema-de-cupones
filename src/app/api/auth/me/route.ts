import { NextResponse } from 'next/server';
import { userRepository } from '@/infrastructure/repositories/user-repository';
import { getSessionUser } from '@/infrastructure/auth/crypto';
import { handleApiError } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ user: null });
    }
    const user = userRepository.findById(session.userId);
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
