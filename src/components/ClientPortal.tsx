'use client';

import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Clock,
  CreditCard,
  Play,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND_CONFIG, getAllowedCategoryForTheme } from '@/config/brand';
import { formatCurrency } from '@/domain/card-utils';
import type { GiftCardDetails, SalonService, User } from '@/domain/types';
import { GiftCardVisual } from '@/components/GiftCardVisual';

interface ClientPortalProps {
  user: User;
  cards: GiftCardDetails[];
  services: SalonService[];
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-BO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function ClientPortal({ user, cards, services }: ClientPortalProps) {
  const [selectedCardId, setSelectedCardId] = useState<string>(
    cards[0]?.id ?? '',
  );
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const selectedCard =
    cards.find((c) => c.id === selectedCardId) ?? cards[0] ?? null;

  const totalBalance = cards.reduce(
    (sum, c) => (c.status === 'ACTIVE' ? sum + c.balance : sum),
    0,
  );

  const currentTier =
    [...BRAND_CONFIG.rewardTiers]
      .reverse()
      .find((t) => user.rewardPoints >= t.minPoints) ??
    BRAND_CONFIG.rewardTiers[0];

  const nextTier = BRAND_CONFIG.rewardTiers.find(
    (t) => t.minPoints > user.rewardPoints,
  );

  const progressPct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((user.rewardPoints - currentTier.minPoints) /
            (nextTier.minPoints - currentTier.minPoints)) *
            100,
        ),
      )
    : 100;

  return (
    <main className="obsidian-atelier mx-auto max-w-6xl space-y-12 px-4 pb-24 pt-8 sm:px-6">
      {/* Dark Luxury Greeting & Quick Summary */}
      <section className="flex flex-col justify-between gap-6 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6 shadow-xl sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d0ae72]">
            <Sparkles className="h-3.5 w-3.5" />
            Portal Privado de Clienta
          </span>
          <h1 className="font-serif-display text-4xl font-normal text-[#f5efe6] sm:text-5xl">
            Bienvenida, <em className="italic text-[#e7ca92]">{user.fullName}</em>
          </h1>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <p className="text-xs text-[#a89e90] sm:text-sm">
              Presenta el código QR de tu tarjeta en recepción para abonar tus rituales.
            </p>
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#d0ae72]/45 bg-[#0b0a09] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
            >
              <Play className="h-3 w-3" />
              Ver tutorial de uso
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-lg border border-[#d0ae72]/25 bg-[#0b0a09] px-5 py-3.5">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
              Saldo Total Disponible
            </span>
            <span className="font-serif-display text-3xl font-normal text-[#f5efe6]">
              {formatCurrency(totalBalance)}
            </span>
          </div>

          <div className="rounded-lg border border-[#d0ae72]/45 bg-gradient-to-br from-[#1f1a14] to-[#141210] px-5 py-3.5">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
              <Award className="h-3.5 w-3.5" />
              Club Ceci
            </span>
            <span className="font-serif-display text-3xl font-normal text-[#e7ca92]">
              {user.rewardPoints} pts
            </span>
          </div>
        </div>
      </section>

      {cards.length === 0 ? (
        <section className="rounded-xl border border-dashed border-[#d0ae72]/30 bg-[#141210] p-12 text-center">
          <CreditCard className="mx-auto h-10 w-10 text-[#d0ae72]/70" />
          <h2 className="font-serif-display mt-3 text-3xl font-normal text-[#f5efe6]">
            Aún no tienes una Gift Card asignada
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#a89e90]">
            Solicita tu Gift Card en recepción de {BRAND_CONFIG.fullName} para verla aquí al instante.
          </p>
        </section>
      ) : (
        <section className="grid gap-8 lg:grid-cols-12">
          {/* Left column: Interactive Gift Card(s) + Rewards Tier */}
          <div className="space-y-6 lg:col-span-5">
            {cards.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {cards.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedCardId(card.id)}
                    className={`rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedCard?.id === card.id
                        ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                        : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]'
                    }`}
                  >
                    Tarjeta #{idx + 1} · {formatCurrency(card.balance)}
                  </button>
                ))}
              </div>
            )}

            {selectedCard && (() => {
              const selectedAllowedCategory =
                selectedCard.allowedCategory ??
                getAllowedCategoryForTheme(selectedCard.theme);
              return (
                <div className="space-y-2.5">
                  <div
                    className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1 text-[11px] font-medium ${
                      selectedAllowedCategory
                        ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                        : 'border-[#d0ae72]/30 bg-[#141210] text-[#e7ca92]'
                    }`}
                  >
                    {selectedAllowedCategory
                      ? `Exclusiva para servicios de: ${selectedAllowedCategory}`
                      : 'Uso general · Válida en todos los servicios'}
                  </div>
                  <GiftCardVisual
                    cardNumber={selectedCard.cardNumber}
                    qrToken={selectedCard.qrToken}
                    tierName={selectedCard.tierName}
                    theme={selectedCard.theme}
                    allowedCategory={selectedAllowedCategory}
                    holderName={selectedCard.recipientName || user.fullName}
                    balance={selectedCard.balance}
                    faceValue={selectedCard.faceValue}
                    status={selectedCard.status}
                    giftMessage={selectedCard.giftMessage}
                  />
                </div>
              );
            })()}

            {/* Loyalty / Rewards Card */}
            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                    Club de Recompensas
                  </span>
                  <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                    {currentTier.name}
                  </h3>
                </div>
                <span className="rounded-sm border border-[#d0ae72]/40 bg-[#0b0a09] px-3 py-1 text-xs font-semibold text-[#e7ca92]">
                  {user.rewardPoints} pts
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[#a89e90]">{currentTier.perk}</p>

              <div className="mt-4">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0b0a09]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9e7d47] via-[#d0ae72] to-[#e7ca92] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[#a89e90]">
                  {nextTier
                    ? `Te faltan ${nextTier.minPoints - user.rewardPoints} puntos para alcanzar ${nextTier.name}.`
                    : 'Has alcanzado el nivel máximo del club.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Transaction History */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6 shadow-xs sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-[#d0ae72]/20 pb-4">
                <div>
                  <h2 className="font-serif-display text-2xl font-normal text-[#f5efe6] sm:text-3xl">
                    Movimientos de la tarjeta
                  </h2>
                  <p className="text-xs text-[#a89e90]">
                    Historial en vivo de consumos y recargas en {selectedCard?.tierName}.
                  </p>
                </div>
                {selectedCard && (
                  <span className="rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-1 font-mono text-xs font-medium text-[#e7ca92]">
                    {selectedCard.qrToken}
                  </span>
                )}
              </div>

              {!selectedCard || selectedCard.transactions.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#a89e90]">
                  No hay movimientos registrados todavía.
                </p>
              ) : (
                <div className="divide-y divide-white/10">
                  {selectedCard.transactions.map((tx) => {
                    const isCredit = tx.type === 'ISSUE' || tx.type === 'TOPUP';
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                              tx.type === 'REDEEM'
                                ? 'border-rose-500/30 bg-rose-950/50 text-rose-300'
                                : tx.type === 'TOPUP'
                                  ? 'border-amber-500/30 bg-amber-950/50 text-amber-300'
                                  : 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                            }`}
                          >
                            {tx.type === 'REDEEM' ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : tx.type === 'TOPUP' ? (
                              <PlusCircle className="h-4 w-4" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#f5efe6]">
                              {tx.serviceName || 'Movimiento de tarjeta'}
                            </p>
                            {tx.notes && (
                              <p className="text-xs text-[#a89e90]">{tx.notes}</p>
                            )}
                            <p className="mt-0.5 text-[11px] text-stone-500">
                              {formatDateTime(tx.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p
                            className={`font-serif-display text-lg font-medium ${
                              isCredit ? 'text-emerald-400' : 'text-[#f5efe6]'
                            }`}
                          >
                            {isCredit ? '+' : '-'}
                            {formatCurrency(tx.amount)}
                          </p>
                          <p className="text-[11px] text-[#a89e90]">
                            Saldo: {formatCurrency(tx.balanceAfter)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Available Services for Redemption */}
      <section className="space-y-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#d0ae72]">
            Carta de Rituales
          </span>
          <h2 className="font-serif-display text-3xl font-normal text-[#f5efe6]">
            Servicios disponibles para canje
          </h2>
        </div>

        <div className="divide-y divide-[#d0ae72]/15 rounded-xl border border-[#d0ae72]/20 bg-[#141210] px-5 sm:px-7">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                  {svc.category}
                </span>
                <h3 className="font-serif-display text-xl font-normal text-[#f5efe6]">
                  {svc.name}
                </h3>
              </div>
              <div className="flex items-center gap-5 text-xs">
                <span className="inline-flex items-center gap-1 text-[#a89e90]">
                  <Clock className="h-3.5 w-3.5" />
                  {svc.durationMinutes} min
                </span>
                <span className="font-serif-display text-xl font-medium text-[#e7ca92]">
                  {formatCurrency(svc.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tutorial Video Modal */}
      {tutorialOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setTutorialOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-[#d0ae72]/35 bg-[#141210] p-5 text-[#f5efe6] shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d0ae72]">
                  Guía Rápida
                </span>
                <h3 className="font-serif-display text-2xl font-normal">
                  Cómo activar y usar tu Gift Card
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTutorialOpen(false)}
                className="rounded-sm p-2 text-[#a89e90] hover:bg-white/5 hover:text-[#f5efe6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <video
              controls
              autoPlay
              playsInline
              poster="/images/gift-ritual.png"
              className="aspect-video w-full rounded-lg border border-[#d0ae72]/25 bg-black"
            >
              <source src="/tutorial-gift-card.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      )}
    </main>
  );
}
