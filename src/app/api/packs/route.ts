import { NextResponse } from 'next/server';
import { CARD_THEME_IDS } from '@/config/brand';
import { ValidationError } from '@/domain/errors';
import type { CardTheme } from '@/domain/types';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    const packs = configRepository.listPacks();
    return NextResponse.json({ packs });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdmin();
    const body = (await request.json()) as {
      tierName?: string;
      faceValue?: number;
      salePrice?: number;
      theme?: CardTheme;
      badge?: string;
      description?: string;
    };

    const tierName = body.tierName?.trim() ?? '';
    const faceValue = Number(body.faceValue);
    const salePrice = Number(body.salePrice);
    const theme: CardTheme =
      body.theme && CARD_THEME_IDS.includes(body.theme)
        ? body.theme
        : 'obsidian-gold';

    if (!tierName) {
      throw new ValidationError('El nombre del pack es obligatorio.');
    }
    if (!Number.isFinite(faceValue) || faceValue <= 0) {
      throw new ValidationError('El saldo de la tarjeta debe ser mayor a 0 Bs.');
    }
    if (!Number.isFinite(salePrice) || salePrice < 0) {
      throw new ValidationError('El precio de venta no puede ser negativo.');
    }

    const pack = configRepository.createPack({
      tierName,
      faceValue,
      salePrice,
      theme,
      badge: body.badge?.trim() || `${tierName}`,
      description: body.description?.trim() || '',
    });

    return NextResponse.json({ pack }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
