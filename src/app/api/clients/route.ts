import { NextResponse } from 'next/server';
import { authService } from '@/application/auth-service';
import { userRepository } from '@/infrastructure/repositories/user-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    const clients = userRepository.listClients();
    return NextResponse.json({ clients });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const body = (await request.json()) as {
      username?: string;
      fullName?: string;
      phone?: string | null;
      password?: string;
    };

    const client = authService.createClientUser({
      username: body.username ?? '',
      fullName: body.fullName ?? '',
      phone: body.phone ?? null,
      password: body.password ?? '',
    });

    return NextResponse.json({ client }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
