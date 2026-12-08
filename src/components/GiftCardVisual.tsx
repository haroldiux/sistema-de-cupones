'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Droplets,
  Eye,
  Flower2,
  Gem,
  Leaf,
  Maximize2,
  QrCode,
  RotateCw,
  Sparkles,
  Waves,
  Wifi,
  X,
} from 'lucide-react';
import { formatCurrency } from '@/domain/card-utils';
import type { CardTheme, GiftCardStatus } from '@/domain/types';

export interface GiftCardVisualProps {
  cardNumber: string;
  qrToken: string;
  tierName: string;
  theme: CardTheme;
  allowedCategory?: string | null;
  holderName: string;
  balance: number;
  faceValue: number;
  status?: GiftCardStatus;
  giftMessage?: string | null;
  defaultFlipped?: boolean;
  compact?: boolean;
}

interface ThemeStyle {
  container: string;
  innerBorder: string;
  motifColor: string;
  glowClass: string;
  textPrimary: string;
  textMuted: string;
  badge: string;
  chipBorder: string;
  accentText: string;
  editionLabel?: string;
  editionIcon?: 'fisio' | 'facial' | 'spa' | 'nails' | 'hair' | 'lashes';
}

const THEME_STYLES: Record<CardTheme, ThemeStyle> = {
  'obsidian-gold': {
    container:
      'bg-gradient-to-br from-[#171412] via-[#2b231d] to-[#120f0d] border border-[#c8a26a]/45 shadow-[0_24px_48px_-14px_rgba(24,18,12,0.55)]',
    innerBorder: 'border-[#e7ca92]/15',
    motifColor: 'text-[#e8ca91]',
    glowClass: 'bg-[#e7ca92]/15',
    textPrimary: 'text-[#faf5eb]',
    textMuted: 'text-[#d4c3a3]/80',
    badge: 'bg-[#c8a26a]/20 text-[#f3d9a8] border border-[#c8a26a]/40',
    chipBorder: 'border-[#e6c78c]/60 bg-gradient-to-br from-[#f2d79c] to-[#a97f3c]',
    accentText: 'text-[#e8ca91]',
  },
  'champagne-rose': {
    container:
      'bg-gradient-to-br from-[#f7e7e1] via-[#edd0c7] to-[#dfbab0] border border-[#b98276]/40 shadow-[0_24px_48px_-14px_rgba(145,92,82,0.32)]',
    innerBorder: 'border-[#8f5c52]/20',
    motifColor: 'text-[#6d3e38]',
    glowClass: 'bg-white/35',
    textPrimary: 'text-[#352220]',
    textMuted: 'text-[#6c4b47]/85',
    badge: 'bg-white/60 text-[#5d3935] border border-[#b98276]/40',
    chipBorder: 'border-[#c69586]/60 bg-gradient-to-br from-[#f4dfcf] to-[#c79989]',
    accentText: 'text-[#6d3e38]',
  },
  'pearl-marble': {
    container:
      'bg-gradient-to-br from-[#fcfbf8] via-[#f1ebe1] to-[#e4dacb] border border-[#c8b89e]/60 shadow-[0_24px_48px_-14px_rgba(110,95,75,0.28)]',
    innerBorder: 'border-[#9e8765]/25',
    motifColor: 'text-[#8c6936]',
    glowClass: 'bg-white/50',
    textPrimary: 'text-[#25201b]',
    textMuted: 'text-[#6d6257]',
    badge: 'bg-[#25201b]/5 text-[#493e33] border border-[#b8a58b]/50',
    chipBorder: 'border-[#ccb48b]/60 bg-gradient-to-br from-[#efe0be] to-[#b99961]',
    accentText: 'text-[#8c6936]',
  },
  'velvet-plum': {
    container:
      'bg-gradient-to-br from-[#2b1024] via-[#4a1839] to-[#230b1c] border border-[#e3b587]/40 shadow-[0_24px_48px_-14px_rgba(52,12,39,0.55)]',
    innerBorder: 'border-[#f1cfa0]/18',
    motifColor: 'text-[#f1cfa0]',
    glowClass: 'bg-[#e3b587]/15',
    textPrimary: 'text-[#fdf6f2]',
    textMuted: 'text-[#e6c7d4]/80',
    badge: 'bg-white/10 text-[#f6d9b3] border border-[#e3b587]/40',
    chipBorder: 'border-[#e7c288]/60 bg-gradient-to-br from-[#f3d49b] to-[#b58744]',
    accentText: 'text-[#f1cfa0]',
  },
  'fisio-bloom': {
    container:
      'bg-gradient-to-br from-[#fdf8f5] via-[#f4e4dd] to-[#e6cbc1] border border-[#b57a6d]/50 shadow-[0_24px_48px_-14px_rgba(148,92,80,0.34)]',
    innerBorder: 'border-[#b57a6d]/30',
    motifColor: 'text-[#8e5245]',
    glowClass: 'bg-white/60',
    textPrimary: 'text-[#3c241e]',
    textMuted: 'text-[#775148]/90',
    badge: 'bg-white/65 text-[#64382f] border border-[#b57a6d]/45',
    chipBorder: 'border-[#c48d80]/65 bg-gradient-to-br from-[#f8e6df] to-[#bf8578]',
    accentText: 'text-[#9b5f52]',
    editionLabel: 'Edición Fisioterapia Estética',
    editionIcon: 'fisio',
  },
  'facial-lumiere': {
    container:
      'bg-gradient-to-br from-[#fcf9f3] via-[#f1e4cf] to-[#e2cba8] border border-[#b9935a]/50 shadow-[0_24px_48px_-14px_rgba(164,126,68,0.34)]',
    innerBorder: 'border-[#9c773e]/25',
    motifColor: 'text-[#8a6530]',
    glowClass: 'bg-white/55',
    textPrimary: 'text-[#241c15]',
    textMuted: 'text-[#634f3b]/90',
    badge: 'bg-white/65 text-[#5b411e] border border-[#b9935a]/45',
    chipBorder: 'border-[#c8a56d]/65 bg-gradient-to-br from-[#f7ebd4] to-[#c29b5e]',
    accentText: 'text-[#8a6530]',
    editionLabel: 'Edición Facial',
    editionIcon: 'facial',
  },
  'spa-botanica': {
    container:
      'bg-gradient-to-br from-[#0a1c17] via-[#15352c] to-[#081512] border border-[#c9a86b]/45 shadow-[0_24px_48px_-14px_rgba(8,24,19,0.62)]',
    innerBorder: 'border-[#dfc088]/20',
    motifColor: 'text-[#dfc088]',
    glowClass: 'bg-[#dfc088]/12',
    textPrimary: 'text-[#f5f0e7]',
    textMuted: 'text-[#b7ccc2]/85',
    badge: 'bg-[#dfc088]/15 text-[#f0dab0] border border-[#c9a86b]/40',
    chipBorder: 'border-[#dfc088]/60 bg-gradient-to-br from-[#f1d9a8] to-[#9b7b43]',
    accentText: 'text-[#dfc088]',
    editionLabel: 'Edición Spa & Masajes',
    editionIcon: 'spa',
  },
  'unas-atelier': {
    container:
      'bg-gradient-to-br from-[#321018] via-[#5c1e2d] to-[#240a11] border border-[#e7bca8]/45 shadow-[0_24px_48px_-14px_rgba(62,15,27,0.58)]',
    innerBorder: 'border-[#f2c9b8]/18',
    motifColor: 'text-[#f2c9b8]',
    glowClass: 'bg-[#f2c9b8]/12',
    textPrimary: 'text-[#fdf4f2]',
    textMuted: 'text-[#e4bcc3]/85',
    badge: 'bg-white/10 text-[#f7d8ca] border border-[#e7bca8]/40',
    chipBorder: 'border-[#e7bca8]/60 bg-gradient-to-br from-[#f5dcd0] to-[#b97e6b]',
    accentText: 'text-[#f2c9b8]',
    editionLabel: 'Edición Uñas',
    editionIcon: 'nails',
  },
  'cabello-soie': {
    container:
      'bg-gradient-to-br from-[#1f130c] via-[#412716] to-[#170e08] border border-[#dfb471]/45 shadow-[0_24px_48px_-14px_rgba(38,22,10,0.6)]',
    innerBorder: 'border-[#efc986]/20',
    motifColor: 'text-[#efc986]',
    glowClass: 'bg-[#efc986]/14',
    textPrimary: 'text-[#fbf3e6]',
    textMuted: 'text-[#dcc3a1]/85',
    badge: 'bg-[#efc986]/15 text-[#f6dab0] border border-[#dfb471]/40',
    chipBorder: 'border-[#efc986]/60 bg-gradient-to-br from-[#f4d7a0] to-[#aa7c3a]',
    accentText: 'text-[#efc986]',
    editionLabel: 'Edición Peluquería',
    editionIcon: 'hair',
  },
  'mirada-noir': {
    container:
      'bg-gradient-to-br from-[#0c101b] via-[#192138] to-[#080b13] border border-[#d6c29d]/45 shadow-[0_24px_48px_-14px_rgba(8,12,24,0.65)]',
    innerBorder: 'border-[#dfd0b4]/20',
    motifColor: 'text-[#dfd0b4]',
    glowClass: 'bg-[#dfd0b4]/14',
    textPrimary: 'text-[#f4f2ee]',
    textMuted: 'text-[#b9c2d6]/85',
    badge: 'bg-[#dfd0b4]/15 text-[#efe4ce] border border-[#d6c29d]/40',
    chipBorder: 'border-[#dfd0b4]/60 bg-gradient-to-br from-[#f0e5d1] to-[#a99878]',
    accentText: 'text-[#dfd0b4]',
    editionLabel: 'Edición Cejas & Pestañas',
    editionIcon: 'lashes',
  },
};

function EditionIcon({
  icon,
  className,
}: {
  icon?: ThemeStyle['editionIcon'];
  className: string;
}) {
  switch (icon) {
    case 'fisio':
      return <Flower2 className={className} />;
    case 'facial':
      return <Droplets className={className} />;
    case 'spa':
      return <Leaf className={className} />;
    case 'nails':
      return <Gem className={className} />;
    case 'hair':
      return <Waves className={className} />;
    case 'lashes':
      return <Eye className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

function ThemeWatermark({
  theme,
  colorClass,
}: {
  theme: CardTheme;
  colorClass: string;
}) {
  const baseClass = `pointer-events-none absolute -right-4 top-1/2 h-44 w-44 -translate-y-1/2 opacity-[0.14] ${colorClass}`;

  switch (theme) {
    case 'fisio-bloom':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <path
            d="M90 36C106 62 110 92 90 124C70 92 74 62 90 36Z"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <path
            d="M90 124C62 110 46 84 48 56C72 64 86 88 90 124Z"
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M90 124C118 110 134 84 132 56C108 64 94 88 90 124Z"
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M54 128C74 136 106 136 126 128"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="90" cy="90" r="66" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 4" />
        </svg>
      );
    case 'facial-lumiere':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <circle cx="95" cy="90" r="68" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" />
          <circle cx="95" cy="90" r="48" stroke="currentColor" strokeWidth="0.9" />
          <path
            d="M95 36C95 36 122 72 122 96C122 110.912 109.912 123 95 123C80.088 123 68 110.912 68 96C68 72 95 36 95 36Z"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <path d="M95 54V112M78 88H112" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
        </svg>
      );
    case 'spa-botanica':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <path
            d="M45 148C78 120 105 78 138 26"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M92 94C70 88 58 68 62 46C84 50 98 70 92 94Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M108 72C130 68 148 80 152 100C132 104 114 92 108 72Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M72 122C52 118 38 104 38 86C58 88 72 102 72 122Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="138" cy="26" r="3" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case 'unas-atelier':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <polygon
            points="95,24 146,74 95,152 44,74"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <polygon
            points="95,42 128,74 95,128 62,74"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path d="M44 74H146M95 24V152" stroke="currentColor" strokeWidth="0.75" opacity="0.7" />
        </svg>
      );
    case 'cabello-soie':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <path
            d="M34 132C62 96 76 44 146 34"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M42 146C76 112 92 60 154 52"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M56 156C94 126 110 78 160 72"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          <circle cx="122" cy="64" r="24" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 4" />
        </svg>
      );
    case 'mirada-noir':
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <path
            d="M32 94C56 58 124 58 148 94C124 126 56 126 32 94Z"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <circle cx="90" cy="92" r="21" stroke="currentColor" strokeWidth="1" />
          <path
            d="M90 40V54M60 48L68 60M120 48L112 60M42 66L54 74M138 66L126 74"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 180" fill="none" className={baseClass} aria-hidden="true">
          <circle cx="105" cy="90" r="64" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 5" />
          <circle cx="105" cy="90" r="44" stroke="currentColor" strokeWidth="0.85" />
          <path
            d="M105 42L114 81L153 90L114 99L105 138L96 99L57 90L96 81L105 42Z"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      );
  }
}

const STATUS_LABELS: Record<GiftCardStatus, { label: string; dot: string }> = {
  ACTIVE: { label: 'Activa', dot: 'bg-emerald-400' },
  DEPLETED: { label: 'Sin saldo', dot: 'bg-amber-400' },
  SUSPENDED: { label: 'Suspendida', dot: 'bg-rose-400' },
};

export function GiftCardVisual({
  cardNumber,
  qrToken,
  tierName,
  theme,
  allowedCategory,
  holderName,
  balance,
  faceValue,
  status = 'ACTIVE',
  giftMessage,
  defaultFlipped = false,
  compact = false,
}: GiftCardVisualProps) {
  const [flipped, setFlipped] = useState(defaultFlipped);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);

  const style = THEME_STYLES[theme] ?? THEME_STYLES['obsidian-gold'];
  const statusInfo = STATUS_LABELS[status];
  const effectiveCategory =
    allowedCategory !== undefined
      ? allowedCategory
      : style.editionLabel
        ? style.editionLabel.replace(/^Edición\s+/i, '')
        : null;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrToken, {
      width: 420,
      margin: 2,
      color: {
        dark: '#1c1917',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrToken]);

  return (
    <>
      <div className="w-full max-w-[440px]">
        <div className="perspective-1200 w-full">
          <div
            className={`preserve-3d relative aspect-[1.586/1] w-full transition-transform duration-700 ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* FRONT FACE */}
            <div
              className={`backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[22px] p-5 sm:p-6 ${style.container}`}
            >
              {/* Decorative metallic sheen, inner hairline frame, motif & radial glow */}
              <div className="card-sheen absolute inset-0" />
              <div
                className={`pointer-events-none absolute inset-2.5 rounded-[14px] border ${style.innerBorder}`}
              />
              <ThemeWatermark theme={theme} colorClass={style.motifColor} />
              <div
                className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-2xl ${style.glowClass}`}
              />

              {/* Top Row */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <EditionIcon
                      icon={style.editionIcon}
                      className={`h-4 w-4 ${style.accentText}`}
                    />
                    <span
                      className={`font-serif-display text-lg font-semibold tracking-wider sm:text-xl ${style.textPrimary}`}
                    >
                      CECI BEAUTY
                    </span>
                  </div>
                  <p
                    className={`text-[10px] font-medium uppercase tracking-[0.22em] ${style.textMuted}`}
                  >
                    {tierName}
                    {style.editionLabel ? ` · ${style.editionLabel}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                    {statusInfo.label}
                  </span>
                </div>
              </div>

              {/* Middle Row: EMV Chip & Contactless Icon + Balance */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`relative h-8 w-11 rounded-md border shadow-inner ${style.chipBorder}`}
                  >
                    <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/20" />
                    <div className="absolute inset-y-0 left-1/3 w-px bg-black/20" />
                    <div className="absolute inset-y-0 right-1/3 w-px bg-black/20" />
                  </div>
                  <Wifi className={`h-4 w-4 rotate-90 opacity-65 ${style.textPrimary}`} />
                </div>

                <div className="text-right">
                  <span
                    className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${style.textMuted}`}
                  >
                    Saldo disponible
                  </span>
                  <span
                    className={`font-serif-display block font-bold tracking-tight ${
                      compact ? 'text-2xl' : 'text-2xl sm:text-3xl'
                    } ${style.textPrimary}`}
                  >
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>

              {/* Bottom Row: Card Number & Holder */}
              <div className="relative z-10 space-y-2">
                <p
                  className={`font-mono text-xs tracking-[0.2em] sm:text-sm ${style.textPrimary}`}
                >
                  {cardNumber}
                </p>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className={`block text-[9px] uppercase tracking-[0.18em] ${style.textMuted}`}
                    >
                      Titular
                    </span>
                    <span
                      className={`block truncate text-xs font-semibold uppercase tracking-wider sm:text-sm ${style.textPrimary}`}
                    >
                      {holderName}
                    </span>
                  </div>
                  <span className={`text-[10px] font-medium ${style.textMuted}`}>
                    Valor nominal: {formatCurrency(faceValue)}
                  </span>
                </div>
              </div>
            </div>

            {/* BACK FACE (QR CODE) */}
            <div
              className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[22px] p-5 sm:p-6 ${style.container}`}
            >
              <div className="card-sheen absolute inset-0" />
              <div
                className={`pointer-events-none absolute inset-2.5 rounded-[14px] border ${style.innerBorder}`}
              />
              <ThemeWatermark theme={theme} colorClass={style.motifColor} />

              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <span
                    className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${style.textMuted}`}
                  >
                    Pago en recepción
                  </span>
                  <span
                    className={`font-serif-display text-lg font-semibold ${style.textPrimary}`}
                  >
                    Código QR de Consumo
                  </span>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                  {formatCurrency(balance)}
                </span>
              </div>

              <div className="relative z-10 flex items-center gap-4">
                <div className="shrink-0 rounded-xl bg-white p-2 shadow-md">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR ${qrToken}`}
                      className="h-24 w-24 sm:h-28 sm:w-28"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center text-xs text-stone-400">
                      QR...
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <span
                    className={`block text-[10px] uppercase tracking-[0.16em] ${style.textMuted}`}
                  >
                    Código único
                  </span>
                  <p
                    className={`font-mono text-sm font-bold tracking-wider sm:text-base ${style.textPrimary}`}
                  >
                    {qrToken}
                  </p>
                  {giftMessage ? (
                    <p className={`line-clamp-2 text-[11px] italic ${style.textMuted}`}>
                      &ldquo;{giftMessage}&rdquo;
                    </p>
                  ) : (
                    <p className={`text-[11px] ${style.textMuted}`}>
                      {effectiveCategory
                        ? `Válida exclusivamente para servicios de ${effectiveCategory} en Ceci Beauty Studio.`
                        : 'Presente este QR en caja para abonar cualquier servicio del salón.'}
                    </p>
                  )}
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[10px]">
                <span className={style.textMuted}>Ceci Beauty Studio</span>
                <span className={`font-mono ${style.textMuted}`}>{cardNumber}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action controls beneath the card */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/45 bg-[#141210] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#e7ca92] shadow-xs transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
          >
            {flipped ? (
              <>
                <RotateCw className="h-3.5 w-3.5" />
                Ver frente de tarjeta
              </>
            ) : (
              <>
                <QrCode className="h-3.5 w-3.5" />
                Mostrar código QR para pagar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/10 bg-[#141210] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#a89e90] transition-colors hover:border-[#d0ae72]/40 hover:text-[#f5efe6]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#d0ae72]" />
            Ampliar QR
          </button>
        </div>
      </div>

      {/* Fullscreen QR Modal for easy scanning at reception */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#d0ae72]/35 bg-[#141210] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="text-left">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                  {tierName}
                </p>
                <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                  {holderName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-sm p-2 text-[#a89e90] hover:bg-white/5 hover:text-[#f5efe6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mx-auto inline-block rounded-lg border border-[#d0ae72]/30 bg-white p-4 shadow-lg">
              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt={qrToken} className="h-60 w-60" />
              )}
            </div>

            <p className="mt-4 font-mono text-lg font-semibold tracking-widest text-[#e7ca92]">
              {qrToken}
            </p>
            <p className="mt-1 text-sm text-[#a89e90]">
              Saldo disponible:{' '}
              <strong className="text-[#f5efe6]">{formatCurrency(balance)}</strong>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
