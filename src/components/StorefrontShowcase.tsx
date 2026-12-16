'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Download,
  MessageCircle,
  Play,
  QrCode,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';
import { calculateDiscountPercent, formatCurrency } from '@/domain/card-utils';
import type {
  AppSettings,
  CardTheme,
  GiftCardPackRecord,
  RewardItem,
  SalonService,
  UserRole,
} from '@/domain/types';
import { GiftCardVisual } from '@/components/GiftCardVisual';

interface StorefrontShowcaseProps {
  services: SalonService[];
  packs: GiftCardPackRecord[];
  rewardItems: RewardItem[];
  settings: AppSettings;
  user: { fullName: string; role: UserRole } | null;
}

export function StorefrontShowcase({
  services,
  packs,
  rewardItems,
  settings,
  user,
}: StorefrontShowcaseProps) {
  const generalPacks = packs.filter((p) => !p.allowedCategory);
  const servicePacks = packs.filter((p) => Boolean(p.allowedCategory));
  const defaultPack = generalPacks[1] ?? generalPacks[0] ?? packs[0];

  const [selectedPackId, setSelectedPackId] = useState(defaultPack?.id ?? '');
  const [selectedTheme, setSelectedTheme] = useState<CardTheme>(
    defaultPack?.theme ?? 'obsidian-gold',
  );
  const [packTab, setPackTab] = useState<'general' | 'service'>('general');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<string>('ALL');
  const [serviceSubcategoryFilter, setServiceSubcategoryFilter] =
    useState<string>('ALL');
  const [serviceSearch, setServiceSearch] = useState<string>('');
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderPack, setOrderPack] = useState<GiftCardPackRecord | null>(null);
  const [orderTypeCustom, setOrderTypeCustom] = useState<'general' | 'service'>('general');
  const [customAmount, setCustomAmount] = useState<number>(150);
  const [customServiceCategory, setCustomServiceCategory] = useState<string>(
    'Fisioterapia Estética',
  );
  const [orderFor, setOrderFor] = useState<'regalo' | 'personal'>('regalo');
  const [orderBuyerName, setOrderBuyerName] = useState('');
  const [orderRecipient, setOrderRecipient] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const CUSTOM_AMOUNT_MIN = 100;
  const CUSTOM_AMOUNT_STEP = 50;
  const CUSTOM_AMOUNT_PRESETS = [100, 150, 200, 250, 300, 350, 400, 500];

  const decreaseCustomAmount = () =>
    setCustomAmount((prev) => Math.max(CUSTOM_AMOUNT_MIN, prev - CUSTOM_AMOUNT_STEP));

  const increaseCustomAmount = () =>
    setCustomAmount((prev) => prev + CUSTOM_AMOUNT_STEP);

  const openOrderModal = (pack: GiftCardPackRecord | null) => {
    setOrderPack(pack);
    setOrderTypeCustom(pack?.allowedCategory ? 'service' : packTab);
    setOrderModalOpen(true);
  };

  const buildWhatsAppOrderUrl = () => {
    const themeLabel =
      BRAND_CONFIG.themes.find((t) => t.id === (orderPack?.theme ?? selectedTheme))
        ?.label ?? selectedTheme;

    const lines: string[] = [
      'Hola! Quiero comprar una Gift Card de Ceci Beauty Studio:',
      '',
    ];

    if (orderPack) {
      lines.push(
        `• Tipo: ${
          orderPack.allowedCategory
            ? `Por servicio (Solo ${orderPack.allowedCategory})`
            : 'General (Todos los servicios)'
        }`,
      );
      lines.push(`• Tarjeta: ${orderPack.tierName}`);
      lines.push(
        `• Saldo: ${formatCurrency(orderPack.faceValue)} (Precio especial: ${formatCurrency(orderPack.salePrice)})`,
      );
      lines.push(`• Diseño: ${themeLabel}`);
    } else {
      lines.push(
        `• Tipo: ${
          orderTypeCustom === 'service'
            ? `Por servicio (Solo ${customServiceCategory} · monto personalizado)`
            : 'General (Todos los servicios · monto personalizado)'
        }`,
      );
      lines.push(`• Monto personalizado: ${formatCurrency(customAmount)}`);
      lines.push(`• Diseño preferido: ${themeLabel}`);
    }

    lines.push(
      `• Modalidad: ${
        orderFor === 'regalo'
          ? `Para regalar${orderRecipient.trim() ? ` a ${orderRecipient.trim()}` : ''}`
          : 'Para uso personal'
      }`,
    );

    if (orderBuyerName.trim()) {
      lines.push(`• Mi nombre: ${orderBuyerName.trim()}`);
    }

    if (orderNotes.trim()) {
      lines.push(`• Lo que deseo / detalles: ${orderNotes.trim()}`);
    }

    return `https://wa.me/${BRAND_CONFIG.salesWhatsappE164}?text=${encodeURIComponent(
      lines.join('\n'),
    )}`;
  };

  const normalizeText = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const bsPerPoint =
    settings.pointsPerBs > 0 ? Math.round(1 / settings.pointsPerBs) : 10;

  const SUBCATEGORY_ORDER = [
    'Tratamientos Faciales',
    'Tratamientos Corporales',
    'Electrocauterización',
    'Tratamientos Capilares',
    'Cuidado & Spa',
    'Estructuras & Extensiones',
    'Refuerzo & Técnica',
    'Corte & Cuidado',
    'Coloración & Iluminación',
    'Transición & Canas',
  ];

  const sortSubcategories = (list: string[]) =>
    [...list].sort((a, b) => {
      const ia = SUBCATEGORY_ORDER.indexOf(a);
      const ib = SUBCATEGORY_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b, 'es');
    });

  const serviceCategories = Array.from(new Set(services.map((s) => s.category)));
  const categoryFilteredServices =
    serviceCategoryFilter === 'ALL'
      ? services
      : services.filter((s) => s.category === serviceCategoryFilter);

  const availableSubcategories = sortSubcategories(
    Array.from(
      new Set(
        categoryFilteredServices.map((s) => s.subcategory || 'General'),
      ),
    ),
  );

  const subcategoryFilteredServices =
    serviceSubcategoryFilter === 'ALL'
      ? categoryFilteredServices
      : categoryFilteredServices.filter(
          (s) => (s.subcategory || 'General') === serviceSubcategoryFilter,
        );

  const normalizedQuery = normalizeText(serviceSearch.trim());
  const filteredServices = normalizedQuery
    ? subcategoryFilteredServices.filter((s) =>
        normalizeText(
          `${s.name} ${s.category} ${s.subcategory ?? ''} ${s.description ?? ''}`,
        ).includes(normalizedQuery),
      )
    : subcategoryFilteredServices;

  const groupedServices = sortSubcategories(
    Array.from(
      new Set(filteredServices.map((s) => s.subcategory || 'General')),
    ),
  ).map((subcat) => ({
    subcategory: subcat,
    items: filteredServices.filter(
      (s) => (s.subcategory || 'General') === subcat,
    ),
  }));

  const activePack =
    packs.find((p) => p.id === selectedPackId) ??
    defaultPack ?? {
      id: 'fallback',
      tierName: 'Gift Card Ceci Beauty Studio',
      faceValue: 500,
      salePrice: 480,
      theme: 'obsidian-gold' as CardTheme,
      allowedCategory: null,
      badge: '',
      description: '',
      sortOrder: 0,
      active: true,
    };

  const displayedPacks = packTab === 'general' ? generalPacks : servicePacks;

  const activeTheme =
    BRAND_CONFIG.themes.find((t) => t.id === selectedTheme) ??
    BRAND_CONFIG.themes[0];

  const signatureThemes = BRAND_CONFIG.themes.filter((t) => t.group === 'signature');
  const serviceThemes = BRAND_CONFIG.themes.filter((t) => t.group === 'service');

  function handleSelectPack(packId: string, theme: CardTheme) {
    setSelectedPackId(packId);
    setSelectedTheme(theme);
  }

  return (
    <main className="obsidian-atelier pb-28">
      {/* PATEK-INSPIRED DARK ARCHITECTURAL HERO */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="space-y-7 lg:col-span-6">
            <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#d0ae72]">
              <span className="h-px w-8 bg-[#d0ae72]/60" />
              <span>Maison de Bienestar · Alta Estética</span>
            </div>

            <h1 className="font-serif-display text-5xl font-normal leading-[1.03] tracking-tight text-[#f5efe6] sm:text-6xl lg:text-[4.2rem]">
              El arte de <em className="italic text-[#e7ca92]">regalar</em>{' '}
              bienestar.
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-[#a89e90] sm:text-base">
              Adquiere una Gift Card de{' '}
              <strong className="font-medium text-[#f5efe6]">
                {BRAND_CONFIG.fullName}
              </strong>{' '}
              con saldo preferencial — por ejemplo{' '}
              <strong className="font-medium text-[#e7ca92]">
                500 Bs en servicios por 480 Bs
              </strong>
              . Actívala con tu enlace único y paga en recepción mediante tu
              código QR.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={
                  user
                    ? user.role === 'ADMIN'
                      ? '/admin'
                      : '/mi-tarjeta'
                    : '/login'
                }
                className="inline-flex items-center gap-2.5 rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0b0a09] shadow-[0_0_28px_rgba(208,174,114,0.18)] transition-all hover:bg-[#e7ca92]"
              >
                <span>
                  {user
                    ? user.role === 'ADMIN'
                      ? 'Ir al Panel Salón'
                      : 'Abrir Mi Tarjeta'
                    : 'Acceder a Mi Tarjeta'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#tutorial"
                className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/35 bg-[#141210] px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#e7ca92] transition-colors hover:border-[#d0ae72]"
              >
                <Play className="h-3.5 w-3.5" />
                Ver tutorial
              </a>
            </div>

            {/* Precision Key Figures */}
            <div className="grid grid-cols-3 gap-5 border-t border-[#d0ae72]/20 pt-6">
              <div>
                <span className="font-serif-display block text-2xl font-normal text-[#e7ca92]">
                  500 Bs
                </span>
                <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-[#a89e90]">
                  Por 480 Bs cobrados
                </span>
              </div>
              <div>
                <span className="font-serif-display block text-2xl font-normal text-[#e7ca92]">
                  QR Vivo
                </span>
                <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-[#a89e90]">
                  Pago en recepción
                </span>
              </div>
              <div>
                <span className="font-serif-display block text-2xl font-normal text-[#e7ca92]">
                  Club VIP
                </span>
                <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-[#a89e90]">
                  Puntos por visita
                </span>
              </div>
            </div>
          </div>

          {/* Right Framed Obsidian Showcase + Floating 3D Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-4 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] sm:p-6">
              {/* Architectural Spa Frame */}
              <div className="relative mb-6 h-52 w-full overflow-hidden rounded-lg border border-[#d0ae72]/20 sm:h-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-spa.webp"
                  alt="Interior de Ceci Beauty Studio"
                  decoding="async"
                  className="h-full w-full object-cover brightness-75 contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/35 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.28em] text-[#d0ae72]">
                      Colección Digital · {activeTheme.serviceContext}
                    </span>
                    <span className="font-serif-display text-lg italic text-[#f5efe6]">
                      {activeTheme.label}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#e7ca92] backdrop-blur-xs">
                    Gira al QR
                  </span>
                </div>
              </div>

              {/* Luxury Theme Selector: Clásicas + Ediciones por servicio */}
              <div className="mb-5 space-y-2 rounded-lg border border-[#d0ae72]/15 bg-[#0b0a09]/70 p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#a89e90]">
                    Clásicas:
                  </span>
                  {signatureThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      title={`${t.label} — ${t.serviceContext}`}
                      onClick={() => setSelectedTheme(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all ${
                        selectedTheme === t.id
                          ? 'border-[#d0ae72] bg-[#d0ae72]/15 text-[#f5efe6] shadow-xs'
                          : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatchClass}`}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2">
                  <span className="mr-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                    Por servicio:
                  </span>
                  {serviceThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      title={`${t.label} — Ideal para ${t.serviceContext}`}
                      onClick={() => setSelectedTheme(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all ${
                        selectedTheme === t.id
                          ? 'border-[#d0ae72] bg-[#d0ae72]/15 text-[#f5efe6] shadow-xs'
                          : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatchClass}`}
                      />
                      <span>{t.shortTag}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive 3D Card */}
              <div className="flex justify-center">
                <GiftCardVisual
                  cardNumber="5892 4810 9234 5018"
                  qrToken="CECI-RADI-500A"
                  tierName={activePack.tierName}
                  theme={selectedTheme}
                  allowedCategory={activeTheme.allowedCategory}
                  holderName="SOFÍA MENDOZA"
                  balance={activePack.faceValue}
                  faceValue={activePack.faceValue}
                  status="ACTIVE"
                  giftMessage="Tu momento de bienestar en Ceci Beauty Studio."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HAIRLINE LUXURY STRIP */}
      <div className="border-y border-[#d0ae72]/20 bg-[#141210]/85 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-[10px] font-medium uppercase tracking-[0.3em] text-[#a89e90] sm:px-6">
          <span>Saldo Preferencial</span>
          <span className="hidden text-[#d0ae72] sm:inline">◆</span>
          <span>Pago Instantáneo con QR</span>
          <span className="hidden text-[#d0ae72] sm:inline">◆</span>
          <span>Enlaces Únicos de Regalo</span>
          <span className="hidden text-[#d0ae72] sm:inline">◆</span>
          <span>Club de Recompensas</span>
        </div>
      </div>

      {/* 01 / COLECCIÓN DE TARJETAS */}
      <section id="paquetes" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#d0ae72]">
            Colección 01
          </span>
          <h2 className="font-serif-display mt-2 text-4xl font-normal text-[#f5efe6] sm:text-5xl">
            Tarjetas con <em className="italic text-[#e7ca92]">saldo</em>{' '}
            preferencial
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-[#d0ae72]/60" />
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gift-ritual.webp"
                alt="Presentación de regalo Ceci Beauty Studio"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-lg object-cover brightness-90"
              />
            </div>
            <p className="text-sm leading-relaxed text-[#a89e90]">
              Adquiere tu tarjeta en recepción o solicita un{' '}
              <strong className="font-medium text-[#f5efe6]">
                enlace de regalo de un solo uso
              </strong>{' '}
              para enviarlo por WhatsApp. Quien la recibe crea su usuario y
              contraseña para activarla al instante.
            </p>
            <button
              type="button"
              onClick={() => openOrderModal(null)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-emerald-500/45 bg-emerald-950/35 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200 transition-colors hover:bg-emerald-500 hover:text-[#0b0a09]"
            >
              <MessageCircle className="h-4 w-4" />
              Pedir tarjeta personalizada por WhatsApp
            </button>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPackTab('general')}
                className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  packTab === 'general'
                    ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                    : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
                }`}
              >
                Tarjetas Generales (4% – 7% dto.)
              </button>
              <button
                type="button"
                onClick={() => setPackTab('service')}
                className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  packTab === 'service'
                    ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                    : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
                }`}
              >
                Por Servicio (hasta 15% dto.)
              </button>
            </div>

            {displayedPacks.map((pack, index) => {
              const discount = calculateDiscountPercent(
                pack.faceValue,
                pack.salePrice,
              );
              const isSelected = pack.id === selectedPackId;

              return (
                <div
                  key={pack.id}
                  onClick={() => handleSelectPack(pack.id, pack.theme)}
                  className={`cursor-pointer rounded-xl border p-6 transition-all sm:p-7 ${
                    isSelected
                      ? 'border-[#d0ae72] bg-[#1b1815] shadow-[0_12px_36px_-12px_rgba(208,174,114,0.22)]'
                      : 'border-[#d0ae72]/20 bg-[#141210] hover:border-[#d0ae72]/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif-display text-sm italic text-[#d0ae72]">
                        0{index + 1}
                      </span>
                      <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#e7ca92]">
                        {pack.badge}
                      </span>
                      <span
                        className={`rounded-sm border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                          pack.allowedCategory
                            ? 'border-amber-500/40 bg-amber-950/40 text-amber-200'
                            : 'border-white/10 bg-[#0b0a09] text-[#a89e90]'
                        }`}
                      >
                        {pack.allowedCategory
                          ? `Solo ${pack.allowedCategory}`
                          : 'Todos los servicios'}
                      </span>
                    </div>
                    {discount > 0 && (
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                        {discount}% de beneficio
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <h3 className="font-serif-display text-3xl font-normal text-[#f5efe6]">
                        {pack.tierName}
                      </h3>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#a89e90] sm:text-sm">
                        {pack.description}
                      </p>
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-[#a89e90]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#d0ae72]" />
                        <span>
                          Acredita{' '}
                          {Math.floor(pack.salePrice * settings.pointsPerBs)}{' '}
                          puntos del Club Ceci
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0 sm:text-right">
                      <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#a89e90]">
                        Saldo disponible
                      </span>
                      <span className="font-serif-display block text-3xl font-medium text-[#f5efe6]">
                        {formatCurrency(pack.faceValue)}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#e7ca92]">
                        Precio especial: {formatCurrency(pack.salePrice)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d0ae72]/15 pt-4">
                    <span className="text-[11px] text-[#a89e90]">
                      Solicítala al instante por WhatsApp ({BRAND_CONFIG.salesWhatsapp})
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPack(pack.id, pack.theme);
                        openOrderModal(pack);
                      }}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/60 bg-[#d0ae72] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0b0a09] transition-colors hover:bg-[#e7ca92]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Comprar por WhatsApp
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Custom Amount Selector (from Bs 100 in steps of 50 Bs) */}
            <div className="rounded-xl border border-dashed border-[#d0ae72]/45 bg-[#141210] p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e7ca92]">
                  Monto personalizado · Desde Bs 100
                </span>
                <span className="text-[11px] font-medium text-[#a89e90]">
                  Incrementos de Bs 50 en Bs 50
                </span>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-serif-display text-3xl font-normal text-[#f5efe6]">
                    Elige tu monto a medida
                  </h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#a89e90] sm:text-sm">
                    Solicita una Gift Card por el saldo exacto que prefieras (Bs
                    100, 150, 200, 250 y así sucesivamente), general o por
                    servicio.
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-[#a89e90]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#d0ae72]" />
                    <span>
                      Acredita {Math.floor(customAmount * settings.pointsPerBs)}{' '}
                      puntos del Club Ceci
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-[#d0ae72]/35 bg-[#0b0a09] p-2">
                  <button
                    type="button"
                    onClick={decreaseCustomAmount}
                    disabled={customAmount <= CUSTOM_AMOUNT_MIN}
                    className="rounded-sm border border-[#d0ae72]/30 px-3 py-2 text-xs font-bold text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09] disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label="Restar 50 Bs"
                  >
                    -50
                  </button>
                  <div className="min-w-[118px] text-center">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Saldo elegido
                    </span>
                    <span className="font-serif-display text-2xl font-medium text-[#f5efe6]">
                      {formatCurrency(customAmount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={increaseCustomAmount}
                    className="rounded-sm border border-[#d0ae72]/30 px-3 py-2 text-xs font-bold text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
                    aria-label="Sumar 50 Bs"
                  >
                    +50
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {CUSTOM_AMOUNT_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCustomAmount(amt)}
                    className={`rounded-sm border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      customAmount === amt
                        ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                        : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
                    }`}
                  >
                    Bs {amt}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d0ae72]/15 pt-4">
                <span className="text-[11px] text-[#a89e90]">
                  Válida como tarjeta general o exclusiva por servicio
                </span>
                <button
                  type="button"
                  onClick={() => openOrderModal(null)}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/60 bg-[#d0ae72] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0b0a09] transition-colors hover:bg-[#e7ca92]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Pedir Bs {customAmount} por WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / GUÍA Y VIDEO TUTORIAL PARA CLIENTAS */}
      <section
        id="tutorial"
        className="mx-auto mt-24 max-w-6xl px-4 sm:px-6"
      >
        <div className="rounded-xl border border-[#d0ae72]/30 bg-[#141210] p-6 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d0ae72]">
                <span className="h-px w-8 bg-[#d0ae72]/60" />
                <span>Guía de Uso</span>
              </div>

              <h2 className="font-serif-display text-3xl font-normal leading-tight text-[#f5efe6] sm:text-4xl">
                Cómo activar y usar tu{' '}
                <em className="italic text-[#e7ca92]">Gift Card.</em>
              </h2>
              <p className="text-xs leading-relaxed text-[#a89e90] sm:text-sm">
                Video guiado con audio en español explicando desde la activación
                de tu enlace hasta el pago con código QR en recepción.
              </p>

              <ol className="space-y-3.5 border-t border-[#d0ae72]/20 pt-5 text-xs sm:text-sm">
                <li className="flex gap-3">
                  <span className="font-serif-display text-lg italic text-[#d0ae72]">
                    01.
                  </span>
                  <div>
                    <strong className="block font-medium text-[#f5efe6]">
                      Activa tu enlace de regalo
                    </strong>
                    <span className="text-[#a89e90]">
                      Abre el link único y crea tu usuario y contraseña.
                    </span>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="font-serif-display text-lg italic text-[#d0ae72]">
                    02.
                  </span>
                  <div>
                    <strong className="block font-medium text-[#f5efe6]">
                      Inicia sesión cuando quieras
                    </strong>
                    <span className="text-[#a89e90]">
                      Accede desde tu celular con tu usuario y clave.
                    </span>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="font-serif-display text-lg italic text-[#d0ae72]">
                    03.
                  </span>
                  <div>
                    <strong className="block font-medium text-[#f5efe6]">
                      Consulta tu saldo en tiempo real
                    </strong>
                    <span className="text-[#a89e90]">
                      Revisa tus Bolivianos disponibles, movimientos y puntos.
                    </span>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="font-serif-display text-lg italic text-[#d0ae72]">
                    04.
                  </span>
                  <div>
                    <strong className="block font-medium text-[#f5efe6]">
                      Muestra tu QR al pagar
                    </strong>
                    <span className="text-[#a89e90]">
                      Gira tu tarjeta en recepción y descontamos el servicio.
                    </span>
                  </div>
                </li>
              </ol>

              <div className="pt-2">
                <a
                  href="/tutorial-gift-card.mp4?v=4"
                  download="Tutorial-Gift-Card-Ceci-Beauty-Studio.mp4"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/50 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar video con audio
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-lg border border-[#d0ae72]/30 bg-black shadow-2xl">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster="/images/gift-ritual.webp"
                  className="aspect-video w-full object-cover"
                >
                  <source src="/tutorial-gift-card.mp4?v=4" type="video/mp4" />
                  Tu navegador no admite reproducción de video MP4.
                </video>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-[#a89e90]">
                <span className="inline-flex items-center gap-1.5">
                  <QrCode className="h-3.5 w-3.5 text-[#d0ae72]" />
                  Tutorial narrado paso a paso para clientas
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#d0ae72]" />
                  Ceci Beauty Studio
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / CARTA DE RITUALES */}
      <section id="rituales" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#d0ae72]">
            Colección 03
          </span>
          <h2 className="font-serif-display mt-2 text-4xl font-normal text-[#f5efe6] sm:text-5xl">
            Carta de <em className="italic text-[#e7ca92]">rituales</em>
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-[#d0ae72]/60" />
        </div>

        <div className="space-y-8">
          {/* Compact Top Editorial & Contact Strip */}
          <div className="grid items-center gap-6 rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-4 sm:p-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-lg border border-[#d0ae72]/20 lg:col-span-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ritual-facial.webp"
                alt="Ritual facial de lujo en Ceci Beauty Studio"
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover brightness-90"
              />
            </div>
            <div className="space-y-2.5 lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Club Ceci · 1 punto cada {bsPerPoint} Bs</span>
              </div>
              <p className="text-sm leading-relaxed text-[#a89e90]">
                Utiliza tu saldo en cualquiera de nuestros rituales y acumula puntos
                automáticamente para desbloquear beneficios exclusivos.
              </p>
            </div>
            <div className="rounded-lg border border-[#d0ae72]/20 bg-[#0b0a09]/70 p-4 text-xs text-[#a89e90] lg:col-span-4">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                Reservas &amp; Atención
              </span>
              <p className="mt-1.5 font-medium text-[#f5efe6]">
                WhatsApp: {settings.whatsapp}
              </p>
              <p className="mt-0.5 leading-relaxed">{settings.address}</p>
            </div>
          </div>

          {/* Live Search + Category & Subcategory Filter Pills */}
          <div className="space-y-3">
            <div className="mx-auto max-w-xl">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d0ae72]" />
                <input
                  type="text"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Buscar servicio (ej. Balayage, Soft Gel, Limpieza facial, Canas...)"
                  className="w-full rounded-sm border border-[#d0ae72]/35 bg-[#141210] py-2.5 pl-10 pr-10 text-sm text-[#f5efe6] placeholder:text-[#a89e90]/70 focus:border-[#d0ae72] focus:outline-none"
                />
                {serviceSearch && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setServiceSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-[#a89e90] hover:text-[#f5efe6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {normalizedQuery && (
                <p className="mt-1.5 text-center text-[11px] text-[#a89e90]">
                  Mostrando {filteredServices.length}{' '}
                  {filteredServices.length === 1 ? 'resultado' : 'resultados'} para{' '}
                  <span className="text-[#e7ca92]">&ldquo;{serviceSearch.trim()}&rdquo;</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setServiceCategoryFilter('ALL');
                  setServiceSubcategoryFilter('ALL');
                }}
                className={`rounded-sm border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  serviceCategoryFilter === 'ALL'
                    ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                    : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
                }`}
              >
                Todos ({services.length})
              </button>
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setServiceCategoryFilter(cat);
                    setServiceSubcategoryFilter('ALL');
                  }}
                  className={`rounded-sm border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                    serviceCategoryFilter === cat
                      ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                      : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
                  }`}
                >
                  {cat} ({services.filter((s) => s.category === cat).length})
                </button>
              ))}
            </div>

            {availableSubcategories.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setServiceSubcategoryFilter('ALL')}
                  className={`rounded-full border px-3 py-1 text-[10px] font-medium transition-colors ${
                    serviceSubcategoryFilter === 'ALL'
                      ? 'border-[#d0ae72] bg-[#d0ae72]/15 text-[#f5efe6]'
                      : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                  }`}
                >
                  Todas las subcategorías
                </button>
                {availableSubcategories.map((subcat) => (
                  <button
                    key={subcat}
                    type="button"
                    onClick={() => setServiceSubcategoryFilter(subcat)}
                    className={`rounded-full border px-3 py-1 text-[10px] font-medium transition-colors ${
                      serviceSubcategoryFilter === subcat
                        ? 'border-[#d0ae72] bg-[#d0ae72]/15 text-[#f5efe6]'
                        : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                    }`}
                  >
                    {subcat} (
                    {
                      categoryFilteredServices.filter(
                        (s) => (s.subcategory || 'General') === subcat,
                      ).length
                    }
                    )
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Subcategory-Grouped 3-Column Grid */}
          <div className="space-y-10">
            {groupedServices.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d0ae72]/30 bg-[#141210] p-10 text-center">
                <p className="font-serif-display text-2xl text-[#f5efe6]">
                  No encontramos servicios para &ldquo;{serviceSearch.trim() || serviceCategoryFilter}&rdquo;
                </p>
                <p className="mt-1.5 text-xs text-[#a89e90]">
                  Prueba con otro término o limpia los filtros para ver todo el catálogo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setServiceSearch('');
                    setServiceCategoryFilter('ALL');
                    setServiceSubcategoryFilter('ALL');
                  }}
                  className="mt-4 rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
                >
                  Ver todos los servicios
                </button>
              </div>
            ) : (
              groupedServices.map((group, groupIdx) => (
              <div key={group.subcategory} className="space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-[#d0ae72]/20 pb-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif-display text-sm italic text-[#d0ae72]">
                      0{groupIdx + 1}
                    </span>
                    <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6] sm:text-3xl">
                      {group.subcategory}
                    </h3>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                    {group.items.length}{' '}
                    {group.items.length === 1 ? 'servicio' : 'servicios'}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((svc) => (
                    <div
                      key={svc.id}
                      className="group flex flex-col justify-between rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-5 transition-all hover:border-[#d0ae72]/55 hover:bg-[#1b1815]"
                    >
                      <div className="space-y-2">
                        {svc.imageUrl && (
                          <div className="mb-3 overflow-hidden rounded-lg border border-[#d0ae72]/20 bg-[#0b0a09]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={svc.imageUrl}
                              alt={svc.name}
                              loading="lazy"
                              decoding="async"
                              className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                            {svc.category}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-[#0b0a09]/70 px-2 py-0.5 text-[10px] text-[#a89e90]">
                            <Clock className="h-3 w-3 text-[#d0ae72]" />
                            {svc.durationMinutes >= 240
                              ? '4–6 hrs'
                              : `${svc.durationMinutes} min`}
                          </span>
                        </div>

                        <h4 className="font-serif-display text-2xl font-normal leading-snug text-[#f5efe6]">
                          {svc.name}
                        </h4>

                        {svc.description && (
                          <p className="text-xs leading-relaxed text-[#a89e90]">
                            {svc.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#d0ae72]/15 pt-3.5">
                        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#a89e90]">
                          Acumula puntos Club Ceci
                        </span>
                        <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#e7ca92]">
                          Consultar en recepción
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
            )}
          </div>
        </div>
      </section>

      {/* 04 / TIENDA DE PUNTOS & CLUB CECI */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#d0ae72]">
            Colección 04 · Recompensas
          </span>
          <h2 className="font-serif-display mt-2 text-4xl font-normal text-[#f5efe6] sm:text-5xl">
            Club Ceci &amp; <em className="italic text-[#e7ca92]">Tienda de puntos</em>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#a89e90]">
            Acumula 1 punto cada {bsPerPoint} Bs en tus recargas y consumos para
            subir de nivel y canjear premios desde tu portal.
          </p>
          <div className="mx-auto mt-4 h-px w-16 bg-[#d0ae72]/60" />
        </div>

        {/* Niveles del Club */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {settings.rewardTiers.map((tier, idx) => (
            <div
              key={`${tier.name}-${idx}`}
              className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif-display text-sm italic text-[#d0ae72]">
                  0{idx + 1}
                </span>
                <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e7ca92]">
                  {tier.minPoints}+ pts
                </span>
              </div>
              <h3 className="font-serif-display mt-3 text-2xl font-normal text-[#f5efe6]">
                {tier.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#a89e90]">
                {tier.perk}
              </p>
            </div>
          ))}
        </div>

        {/* Premios canjeables */}
        {rewardItems.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rewardItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-5 transition-colors hover:border-[#d0ae72]/55"
              >
                <div>
                  <span className="inline-block rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e7ca92]">
                    {item.pointsCost} puntos
                  </span>
                  <h4 className="font-serif-display mt-3 text-xl font-normal text-[#f5efe6]">
                    {item.name}
                  </h4>
                  {item.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a89e90]">
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="mt-4 border-t border-white/10 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d0ae72]">
                  {item.category ? `Área: ${item.category}` : 'Canje general en recepción'}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* WhatsApp Gift Card Purchase Modal */}
      {orderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setOrderModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#d0ae72]/40 bg-[#141210] p-6 text-[#f5efe6] shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#d0ae72]/20 pb-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d0ae72]">
                  Compra directa por WhatsApp
                </span>
                <h3 className="font-serif-display mt-1 text-2xl font-normal text-[#f5efe6]">
                  {orderPack
                    ? orderPack.tierName
                    : 'Solicitar Gift Card personalizada'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="rounded-sm p-1.5 text-[#a89e90] transition-colors hover:bg-white/5 hover:text-[#f5efe6]"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {orderPack ? (
                <div className="rounded-lg border border-[#d0ae72]/25 bg-[#0b0a09] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#e7ca92]">
                      {orderPack.allowedCategory
                        ? `Por servicio · Solo ${orderPack.allowedCategory}`
                        : 'General · Todos los servicios'}
                    </span>
                    <span className="font-serif-display text-lg text-[#f5efe6]">
                      {formatCurrency(orderPack.faceValue)}
                    </span>
                  </div>
                  <p className="mt-1 text-[#a89e90]">
                    Precio especial:{' '}
                    <strong className="text-[#e7ca92]">
                      {formatCurrency(orderPack.salePrice)}
                    </strong>
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Tipo de tarjeta
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOrderTypeCustom('general')}
                        className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                          orderTypeCustom === 'general'
                            ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                            : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90]'
                        }`}
                      >
                        General (Todos)
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderTypeCustom('service')}
                        className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                          orderTypeCustom === 'service'
                            ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                            : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90]'
                        }`}
                      >
                        Por servicio
                      </button>
                    </div>
                  </div>

                  {orderTypeCustom === 'service' && (
                    <div>
                      <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Área de servicio
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {['Fisioterapia Estética', 'Uñas', 'Peluquería'].map(
                          (cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCustomServiceCategory(cat)}
                              className={`rounded-sm border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                                customServiceCategory === cat
                                  ? 'border-[#d0ae72] bg-[#d0ae72]/20 text-[#e7ca92]'
                                  : 'border-[#d0ae72]/20 bg-[#0b0a09] text-[#a89e90]'
                              }`}
                            >
                              {cat}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Monto personalizado (desde Bs 100 · de 50 en 50)
                    </label>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[#d0ae72]/35 bg-[#0b0a09] p-2">
                      <button
                        type="button"
                        onClick={decreaseCustomAmount}
                        disabled={customAmount <= CUSTOM_AMOUNT_MIN}
                        className="rounded-sm border border-[#d0ae72]/30 px-3.5 py-2 text-xs font-bold text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        -50 Bs
                      </button>
                      <span className="font-serif-display text-2xl font-medium text-[#f5efe6]">
                        {formatCurrency(customAmount)}
                      </span>
                      <button
                        type="button"
                        onClick={increaseCustomAmount}
                        className="rounded-sm border border-[#d0ae72]/30 px-3.5 py-2 text-xs font-bold text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
                      >
                        +50 Bs
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CUSTOM_AMOUNT_PRESETS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setCustomAmount(amt)}
                          className={`rounded-sm border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            customAmount === amt
                              ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                              : 'border-[#d0ae72]/20 bg-[#0b0a09] text-[#a89e90]'
                          }`}
                        >
                          Bs {amt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  ¿Para quién es la tarjeta?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderFor('regalo')}
                    className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                      orderFor === 'regalo'
                        ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                        : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90]'
                    }`}
                  >
                    Para regalar
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderFor('personal')}
                    className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                      orderFor === 'personal'
                        ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                        : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90]'
                    }`}
                  >
                    Para mí
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={orderBuyerName}
                    onChange={(e) => setOrderBuyerName(e.target.value)}
                    placeholder="Ej. Ana García"
                    className="w-full rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-2 text-xs text-[#f5efe6] placeholder:text-[#a89e90]/60 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
                {orderFor === 'regalo' && (
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Nombre de quien recibe
                    </label>
                    <input
                      type="text"
                      value={orderRecipient}
                      onChange={(e) => setOrderRecipient(e.target.value)}
                      placeholder="Ej. Sofía Mendoza"
                      className="w-full rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-2 text-xs text-[#f5efe6] placeholder:text-[#a89e90]/60 focus:border-[#d0ae72] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Describe lo que quieres (servicio, monto, dedicatoria o consulta)
                </label>
                <textarea
                  rows={3}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Ej. Quiero una tarjeta de Fisioterapia Estética para regalar este sábado con enlace por WhatsApp..."
                  className="w-full rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-2 text-xs text-[#f5efe6] placeholder:text-[#a89e90]/60 focus:border-[#d0ae72] focus:outline-none"
                />
              </div>

              <a
                href={buildWhatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOrderModalOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-emerald-600 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar pedido por WhatsApp ({BRAND_CONFIG.salesWhatsapp})
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
