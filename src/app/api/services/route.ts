import { NextResponse } from 'next/server';
import { ValidationError } from '@/domain/errors';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const services = serviceRepository.listActive();
    return NextResponse.json({ services });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const body = (await request.json()) as {
      name?: string;
      category?: string;
      subcategory?: string | null;
      durationMinutes?: number;
      price?: number;
      description?: string | null;
    };

    const name = body.name?.trim() ?? '';
    const category = body.category?.trim() ?? '';
    const price = Number(body.price);
    const durationMinutes = Number(body.durationMinutes ?? 60);

    if (!name || !category) {
      throw new ValidationError('Nombre y categoría del servicio son obligatorios.');
    }
    if (!Number.isFinite(price) || price <= 0) {
      throw new ValidationError('El precio del servicio debe ser mayor a 0 Bs.');
    }

    const service = serviceRepository.create({
      name,
      category,
      subcategory: body.subcategory ?? null,
      durationMinutes: Number.isFinite(durationMinutes) ? durationMinutes : 60,
      price,
      description: body.description ?? null,
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
