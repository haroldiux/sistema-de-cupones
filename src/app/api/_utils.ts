import { NextResponse } from 'next/server';
import {
  DomainError,
  ForbiddenError,
  UnauthorizedError,
} from '@/domain/errors';
import type { SessionPayload } from '@/domain/types';
import { getSessionUser } from '@/infrastructure/auth/crypto';

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSessionUser();
  if (!session) {
    throw new UnauthorizedError();
  }
  return session;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireSession();
  if (session.role !== 'ADMIN') {
    throw new ForbiddenError('Solo el personal del salón puede realizar esta operación.');
  }
  return session;
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof DomainError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.statusCode },
    );
  }
  console.error('[API Error]', err);
  return NextResponse.json(
    { error: 'Ocurrió un error interno en el servidor.', code: 'INTERNAL_ERROR' },
    { status: 500 },
  );
}
