import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/infrastructure/auth/crypto';
import { handleApiError } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(): Promise<NextResponse> {
  try {
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
