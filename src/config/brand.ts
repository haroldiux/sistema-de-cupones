import type { CardTheme } from '@/domain/types';

export interface GiftCardPack {
  id: string;
  tierName: string;
  faceValue: number;
  salePrice: number;
  theme: CardTheme;
  badge: string;
  description: string;
}

export interface CardThemeMeta {
  id: CardTheme;
  label: string;
  swatchClass: string;
}

export const BRAND_CONFIG = {
  name: 'CECI',
  subtitle: 'Beauty Studio',
  fullName: 'Ceci Beauty Studio',
  tagline: 'Rituales de belleza, bienestar y tarjetas exclusivas con saldo preferencial.',
  currency: 'Bs',
  pointsPerBs: 0.1, // 1 reward point per 10 Bs
  rewardTiers: [
    { name: 'Nivel Perla', minPoints: 0, perk: 'Acumulación de 1 punto cada 10 Bs' },
    { name: 'Nivel Rosa', minPoints: 100, perk: '5% adicional en recargas y prioridad en agenda' },
    { name: 'Nivel Oro Ceci', minPoints: 250, perk: '10% de bonificación y ritual facial de cumpleaños' },
  ],
  packs: [
    {
      id: 'pack-esencial',
      tierName: 'Tarjeta Esencial',
      faceValue: 250,
      salePrice: 240,
      theme: 'champagne-rose' as CardTheme,
      badge: 'Ahorra 10 Bs',
      description: 'Ideal para manicura spa, diseño de cejas o hidratación facial.',
    },
    {
      id: 'pack-radiante',
      tierName: 'Tarjeta Radiante',
      faceValue: 500,
      salePrice: 480,
      theme: 'obsidian-gold' as CardTheme,
      badge: 'Más elegida · Ahorra 20 Bs',
      description: 'Nuestro pase estrella: 500 Bs en cualquier servicio por solo 480 Bs.',
    },
    {
      id: 'pack-vip',
      tierName: 'Tarjeta Ceci VIP',
      faceValue: 1000,
      salePrice: 930,
      theme: 'velvet-plum' as CardTheme,
      badge: '7% de beneficio · Ahorra 70 Bs',
      description: 'Experiencia integral de estética, spa y tratamientos capilares premium.',
    },
  ] satisfies GiftCardPack[],
  themes: [
    {
      id: 'obsidian-gold',
      label: 'Obsidiana & Oro',
      swatchClass: 'from-stone-950 via-stone-800 to-amber-700',
    },
    {
      id: 'champagne-rose',
      label: 'Champagne & Rosa',
      swatchClass: 'from-rose-200 via-amber-100 to-rose-300',
    },
    {
      id: 'pearl-marble',
      label: 'Mármol Perla',
      swatchClass: 'from-stone-100 via-stone-200 to-amber-200',
    },
    {
      id: 'velvet-plum',
      label: 'Ciruela Velvet',
      swatchClass: 'from-rose-950 via-fuchsia-950 to-amber-600',
    },
  ] satisfies CardThemeMeta[],
} as const;
