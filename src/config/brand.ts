import type { CardTheme } from '@/domain/types';

export interface GiftCardPack {
  id: string;
  tierName: string;
  faceValue: number;
  salePrice: number;
  theme: CardTheme;
  allowedCategory: string | null;
  badge: string;
  description: string;
}

export interface CardThemeMeta {
  id: CardTheme;
  label: string;
  serviceContext: string;
  allowedCategory: string | null;
  shortTag: string;
  group: 'signature' | 'service';
  swatchClass: string;
}

export const BRAND_CONFIG = {
  name: 'CECI',
  subtitle: 'Beauty Studio',
  fullName: 'Ceci Beauty Studio',
  tagline: 'Rituales de belleza, bienestar y tarjetas exclusivas con saldo preferencial.',
  whatsapp: '779 09007',
  salesWhatsapp: '783 11416',
  salesWhatsappE164: '59178311416',
  address: 'Calle Falsuri entre Colombia y Heroínas · Ceci Chávez Beauty Studio',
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
      allowedCategory: null,
      badge: 'Ahorra 10 Bs',
      description: 'Ideal para manicura spa, diseño de cejas o hidratación facial.',
    },
    {
      id: 'pack-radiante',
      tierName: 'Tarjeta Radiante',
      faceValue: 500,
      salePrice: 480,
      theme: 'obsidian-gold' as CardTheme,
      allowedCategory: null,
      badge: 'Más elegida · Ahorra 20 Bs',
      description: 'Nuestro pase estrella: 500 Bs en cualquier servicio por solo 480 Bs.',
    },
    {
      id: 'pack-vip',
      tierName: 'Tarjeta Ceci VIP',
      faceValue: 1000,
      salePrice: 930,
      theme: 'velvet-plum' as CardTheme,
      allowedCategory: null,
      badge: '7% de beneficio · Ahorra 70 Bs',
      description: 'Experiencia integral de estética, spa y tratamientos capilares premium.',
    },
  ] satisfies GiftCardPack[],
  servicePacks: [
    {
      id: 'pack-fisio-esencial',
      tierName: 'Pase Fisioterapia Estética',
      faceValue: 400,
      salePrice: 340,
      theme: 'fisio-bloom' as CardTheme,
      allowedCategory: 'Fisioterapia Estética',
      badge: 'Ahorra 60 Bs · Solo Fisioterapia',
      description: 'Exclusiva para Bloom Skin: faciales, corporales, electrocauterización y capilares.',
    },
    {
      id: 'pack-fisio-intensivo',
      tierName: 'Pase Fisioterapia Intensiva',
      faceValue: 800,
      salePrice: 680,
      theme: 'fisio-bloom' as CardTheme,
      allowedCategory: 'Fisioterapia Estética',
      badge: '15% de beneficio · Ahorra 120 Bs',
      description: 'Ideal para paquetes corporales (Reductivo, Ultrasonic, Bloom Body) o protocolos PDRN y Exosomas.',
    },
    {
      id: 'pack-unas',
      tierName: 'Pase Uñas Couture',
      faceValue: 200,
      salePrice: 170,
      theme: 'unas-atelier' as CardTheme,
      allowedCategory: 'Uñas',
      badge: 'Ahorra 30 Bs · Solo Uñas',
      description: 'Exclusiva para servicios de manicura y pedicura del estudio.',
    },
    {
      id: 'pack-peluqueria',
      tierName: 'Pase Peluquería Seda',
      faceValue: 400,
      salePrice: 340,
      theme: 'cabello-soie' as CardTheme,
      allowedCategory: 'Peluquería',
      badge: 'Ahorra 60 Bs · Solo Peluquería',
      description: 'Exclusiva para tratamientos de peluquería, coloración e hidratación.',
    },
  ] satisfies GiftCardPack[],
  themes: [
    {
      id: 'obsidian-gold',
      label: 'Obsidiana & Oro',
      serviceContext: 'Todos los servicios',
      allowedCategory: null,
      shortTag: 'Clásica',
      group: 'signature',
      swatchClass: 'from-stone-950 via-stone-800 to-amber-700',
    },
    {
      id: 'champagne-rose',
      label: 'Oro Rosa & Bronce',
      serviceContext: 'Todos los servicios',
      allowedCategory: null,
      shortTag: 'Clásica',
      group: 'signature',
      swatchClass: 'from-[#241215] via-[#6e333d] to-[#e4a99b]',
    },
    {
      id: 'pearl-marble',
      label: 'Zafiro & Platino',
      serviceContext: 'Todos los servicios',
      allowedCategory: null,
      shortTag: 'Clásica',
      group: 'signature',
      swatchClass: 'from-[#0c1322] via-[#1f355c] to-[#cfd9ea]',
    },
    {
      id: 'velvet-plum',
      label: 'Ciruela Velvet',
      serviceContext: 'Todos los servicios',
      allowedCategory: null,
      shortTag: 'Clásica',
      group: 'signature',
      swatchClass: 'from-rose-950 via-fuchsia-950 to-amber-600',
    },
    {
      id: 'fisio-bloom',
      label: 'Fisioterapia Estética · Esmeralda & Oro',
      serviceContext: 'Fisioterapia Estética',
      allowedCategory: 'Fisioterapia Estética',
      shortTag: 'Fisioterapia Estética',
      group: 'service',
      swatchClass: 'from-[#091c18] via-[#1a4d41] to-[#d6b274]',
    },
    {
      id: 'unas-atelier',
      label: 'Uñas · Rouge Couture',
      serviceContext: 'Uñas',
      allowedCategory: 'Uñas',
      shortTag: 'Uñas',
      group: 'service',
      swatchClass: 'from-[#441520] via-[#7b293b] to-[#e9bfa9]',
    },
    {
      id: 'cabello-soie',
      label: 'Peluquería · Seda & Ámbar',
      serviceContext: 'Peluquería',
      allowedCategory: 'Peluquería',
      shortTag: 'Peluquería',
      group: 'service',
      swatchClass: 'from-[#24160d] via-[#5c3920] to-[#e5be7e]',
    },
  ] satisfies CardThemeMeta[],
} as const;

export const CARD_THEME_IDS: CardTheme[] = [
  ...BRAND_CONFIG.themes.map((t) => t.id),
  'facial-lumiere',
  'spa-botanica',
  'mirada-noir',
];

export const ALL_GIFT_CARD_PACKS: GiftCardPack[] = [
  ...BRAND_CONFIG.packs,
  ...BRAND_CONFIG.servicePacks,
];

const LEGACY_THEME_CATEGORIES: Partial<Record<CardTheme, string>> = {
  'facial-lumiere': 'Fisioterapia Estética',
  'spa-botanica': 'Fisioterapia Estética',
  'mirada-noir': 'Fisioterapia Estética',
};

export function getAllowedCategoryForTheme(theme: CardTheme): string | null {
  const active = BRAND_CONFIG.themes.find((t) => t.id === theme);
  if (active) return active.allowedCategory;
  return LEGACY_THEME_CATEGORIES[theme] ?? null;
}
