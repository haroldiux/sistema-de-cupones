'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Gift,
  Lock,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { BRAND_CONFIG, getAllowedCategoryForTheme } from '@/config/brand';
import { formatCurrency } from '@/domain/card-utils';
import type { PublicGiftInvite } from '@/domain/types';
import { GiftCardVisual } from '@/components/GiftCardVisual';

interface GiftClaimViewProps {
  invite: PublicGiftInvite | null;
}

export function GiftClaimView({ invite }: GiftClaimViewProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(invite?.recipientName ?? '');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!invite) {
    return (
      <main className="obsidian-atelier mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center">
        <div className="w-full rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-9 shadow-xl">
          <Gift className="mx-auto h-11 w-11 text-[#d0ae72]" />
          <h1 className="font-serif-display mt-4 text-3xl font-normal text-[#f5efe6]">
            Enlace de regalo no encontrado
          </h1>
          <p className="mt-2 text-sm text-[#a89e90]">
            Verifica que el enlace esté completo o solicita asistencia en recepción de{' '}
            {BRAND_CONFIG.fullName}.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
          >
            Ir a iniciar sesión
          </Link>
        </div>
      </main>
    );
  }

  if (invite.status !== 'PENDING') {
    const isClaimed = invite.status === 'CLAIMED';
    return (
      <main className="obsidian-atelier mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center">
        <div className="w-full rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-9 shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#d0ae72]/40 bg-[#0b0a09] text-[#e7ca92]">
            {isClaimed ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <Gift className="h-6 w-6" />
            )}
          </div>
          <h1 className="font-serif-display mt-4 text-3xl font-normal text-[#f5efe6]">
            {isClaimed
              ? 'Este enlace de regalo ya fue activado'
              : 'Este enlace de regalo fue cancelado'}
          </h1>
          <p className="mt-2 text-sm text-[#a89e90]">
            {isClaimed
              ? 'Por seguridad, cada enlace es de un solo uso. Si ya creaste tu usuario y contraseña, inicia sesión para ver tu Gift Card.'
              : 'Comunícate con recepción para recibir un nuevo enlace.'}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
          >
            Ingresar a Mi Tarjeta
          </Link>
        </div>
      </main>
    );
  }

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!invite) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/gift-invites/${encodeURIComponent(invite.token)}/claim`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            username,
            phone: phone || null,
            password,
          }),
        },
      );
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? 'No se pudo activar tu regalo.');
        setLoading(false);
        return;
      }

      router.push('/mi-tarjeta');
      router.refresh();
    } catch {
      setError('Error de conexión al activar tu regalo.');
      setLoading(false);
    }
  }

  return (
    <main className="obsidian-atelier mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 border-b border-[#d0ae72]/50 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d0ae72]">
          <Gift className="h-3.5 w-3.5" />
          Obsequio Exclusivo · Ceci Beauty Studio
        </span>

        <h1 className="font-serif-display mt-4 text-4xl font-normal text-[#f5efe6] sm:text-5xl">
          {invite.senderName ? (
            <>
              <em className="italic text-[#e7ca92]">{invite.senderName}</em> te
              regaló un momento en Ceci Beauty Studio
            </>
          ) : (
            <>
              Alguien especial te regaló un{' '}
              <em className="italic text-[#e7ca92]">momento en Ceci Beauty Studio</em>
            </>
          )}
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#a89e90] sm:text-base">
          Tienes{' '}
          <strong className="font-medium text-[#e7ca92]">
            {formatCurrency(invite.faceValue)}
          </strong>{' '}
          {(invite.allowedCategory ?? getAllowedCategoryForTheme(invite.theme))
            ? `disponibles exclusivamente para servicios de ${
                invite.allowedCategory ?? getAllowedCategoryForTheme(invite.theme)
              } en `
            : 'disponibles para disfrutar en cualquier servicio de '}
          {BRAND_CONFIG.fullName}. Crea tu usuario y contraseña para activar tu
          tarjeta digital.
        </p>
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Card Unboxing Preview */}
        <div className="flex flex-col items-center lg:col-span-6">
          <div className="w-full max-w-[460px] rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5 shadow-2xl sm:p-6">
            <GiftCardVisual
              cardNumber="5892 •••• •••• ••••"
              qrToken={invite.token}
              tierName={invite.tierName}
              theme={invite.theme}
              allowedCategory={
                invite.allowedCategory ?? getAllowedCategoryForTheme(invite.theme)
              }
              holderName={fullName.trim() || invite.recipientName || 'TU NOMBRE'}
              balance={invite.faceValue}
              faceValue={invite.faceValue}
              status="ACTIVE"
              giftMessage={invite.giftMessage}
            />

            {invite.giftMessage && (
              <div className="mt-4 rounded-lg border border-[#d0ae72]/30 bg-[#0b0a09] p-4 text-center">
                <span className="block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d0ae72]">
                  Dedicatoria
                </span>
                <p className="font-serif-display mt-1 text-xl italic text-[#f5efe6]">
                  &ldquo;{invite.giftMessage}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Account Creation & Activation Form */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-[#d0ae72]/30 bg-[#141210] p-6 shadow-2xl sm:p-8">
            <div className="mb-5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                <Sparkles className="h-3.5 w-3.5" />
                Enlace de un solo uso · {invite.token}
              </div>
              <h2 className="font-serif-display mt-1 text-3xl font-normal text-[#f5efe6]">
                Activa tu <em className="italic text-[#e7ca92]">Gift Card</em>
              </h2>
              <p className="mt-1 text-xs text-[#a89e90]">
                Con este acceso podrás ingresar siempre para ver tu saldo y mostrar tu QR en caja.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-sm border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                  Tu nombre completo
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. Mariana Torrico"
                    className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-2.5 pl-10 pr-4 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                    Elige un usuario
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ej. mariana.t"
                    className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] px-3.5 py-2.5 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                    WhatsApp (opcional)
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+591 7..."
                      className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-2.5 pl-10 pr-3 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                  Crea tu contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-2.5 pl-10 pr-4 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0b0a09] shadow-sm transition-colors hover:bg-[#e7ca92] disabled:opacity-60"
              >
                {loading
                  ? 'Activando tu Gift Card...'
                  : `Activar mi Gift Card (${formatCurrency(invite.faceValue)})`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
