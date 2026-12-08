'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Maximize2,
  QrCode,
  RotateCw,
  Sparkles,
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
  textPrimary: string;
  textMuted: string;
  badge: string;
  chipBorder: string;
  accentText: string;
}

const THEME_STYLES: Record<CardTheme, ThemeStyle> = {
  'obsidian-gold': {
    container:
      'bg-gradient-to-br from-[#171412] via-[#2b231d] to-[#120f0d] border border-[#c8a26a]/45 shadow-[0_24px_48px_-14px_rgba(24,18,12,0.55)]',
    textPrimary: 'text-[#faf5eb]',
    textMuted: 'text-[#d4c3a3]/80',
    badge: 'bg-[#c8a26a]/20 text-[#f3d9a8] border border-[#c8a26a]/40',
    chipBorder: 'border-[#e6c78c]/60 bg-gradient-to-br from-[#f2d79c] to-[#a97f3c]',
    accentText: 'text-[#e8ca91]',
  },
  'champagne-rose': {
    container:
      'bg-gradient-to-br from-[#f7e7e1] via-[#edd0c7] to-[#dfbab0] border border-[#b98276]/40 shadow-[0_24px_48px_-14px_rgba(145,92,82,0.32)]',
    textPrimary: 'text-[#352220]',
    textMuted: 'text-[#6c4b47]/85',
    badge: 'bg-white/60 text-[#5d3935] border border-[#b98276]/40',
    chipBorder: 'border-[#c69586]/60 bg-gradient-to-br from-[#f4dfcf] to-[#c79989]',
    accentText: 'text-[#6d3e38]',
  },
  'pearl-marble': {
    container:
      'bg-gradient-to-br from-[#fcfbf8] via-[#f1ebe1] to-[#e4dacb] border border-[#c8b89e]/60 shadow-[0_24px_48px_-14px_rgba(110,95,75,0.28)]',
    textPrimary: 'text-[#25201b]',
    textMuted: 'text-[#6d6257]',
    badge: 'bg-[#25201b]/5 text-[#493e33] border border-[#b8a58b]/50',
    chipBorder: 'border-[#ccb48b]/60 bg-gradient-to-br from-[#efe0be] to-[#b99961]',
    accentText: 'text-[#8c6936]',
  },
  'velvet-plum': {
    container:
      'bg-gradient-to-br from-[#2b1024] via-[#4a1839] to-[#230b1c] border border-[#e3b587]/40 shadow-[0_24px_48px_-14px_rgba(52,12,39,0.55)]',
    textPrimary: 'text-[#fdf6f2]',
    textMuted: 'text-[#e6c7d4]/80',
    badge: 'bg-white/10 text-[#f6d9b3] border border-[#e3b587]/40',
    chipBorder: 'border-[#e7c288]/60 bg-gradient-to-br from-[#f3d49b] to-[#b58744]',
    accentText: 'text-[#f1cfa0]',
  },
};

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
              {/* Decorative metallic sheen & radial glow */}
              <div className="card-sheen absolute inset-0" />
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

              {/* Top Row */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className={`h-4 w-4 ${style.accentText}`} />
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
                      Presente este QR en caja para abonar cualquier servicio del salón.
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
