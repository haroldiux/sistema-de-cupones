import { NextResponse } from 'next/server';
import { NotFoundError, ValidationError } from '@/domain/errors';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      category?: string;
      subcategory?: string | null;
      durationMinutes?: number;
      price?: number;
      priceVariable?: boolean;
      imageUrl?: string | null;
      description?: string | null;
      active?: boolean;
    };

    const name = body.name?.trim() ?? '';
    const category = body.category?.trim() ?? '';
    const priceVariable = Boolean(body.priceVariable);
    const price = Number(body.price ?? 0);
    const durationMinutes = Number(body.durationMinutes ?? 60);

    if (!name || !category) {
      throw new ValidationError('Nombre y categoría del servicio son obligatorios.');
    }
    if (!priceVariable && (!Number.isFinite(price) || price <= 0)) {
      throw new ValidationError('El precio del servicio debe ser mayor a 0 Bs.');
    }

    const updated = serviceRepository.update(id, {
      name,
      category,
      subcategory: body.subcategory ?? null,
      durationMinutes: Number.isFinite(durationMinutes) ? durationMinutes : 60,
      price: priceVariable ? 0 : price,
      priceVariable,
      imageUrl: body.imageUrl,
      description: body.description ?? null,
      active: body.active,
    });

    if (!updated) {
      throw new NotFoundError('Servicio no encontrado.');
    }

    return NextResponse.json({ service: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const removed = serviceRepository.remove(id);
    if (!removed) {
      throw new NotFoundError('Servicio no encontrado.');
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
