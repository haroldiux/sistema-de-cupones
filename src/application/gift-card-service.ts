import {
  calculateRewardPoints,
  generateCardNumber,
  generateQrToken,
  roundMoney,
} from '@/domain/card-utils';
import {
  CardInactiveError,
  InsufficientBalanceError,
  NotFoundError,
  ValidationError,
} from '@/domain/errors';
import { CARD_THEME_IDS, getAllowedCategoryForTheme } from '@/config/brand';
import type {
  CardTheme,
  GiftCardDetails,
  GiftCardStatus,
} from '@/domain/types';
import { withTransaction } from '@/infrastructure/db/database';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { serviceRepository } from '@/infrastructure/repositories/service-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const giftCardService = {
  issueGiftCard(input: {
    userId: string;
    tierName: string;
    theme: CardTheme;
    faceValue: number;
    salePrice: number;
    giftMessage?: string | null;
    recipientName?: string | null;
    performedBy: string;
  }): GiftCardDetails {
    const faceValue = roundMoney(Number(input.faceValue));
    const salePrice = roundMoney(Number(input.salePrice));

    if (!Number.isFinite(faceValue) || faceValue <= 0) {
      throw new ValidationError('El valor nominal de la tarjeta debe ser mayor a 0 Bs.');
    }
    if (!Number.isFinite(salePrice) || salePrice < 0) {
      throw new ValidationError('El precio de venta no puede ser negativo.');
    }
    if (!input.tierName.trim()) {
      throw new ValidationError('Ingrese un nombre o categoría para la tarjeta.');
    }

    const theme: CardTheme = CARD_THEME_IDS.includes(input.theme)
      ? input.theme
      : 'obsidian-gold';
    const allowedCategory = getAllowedCategoryForTheme(theme);

    const owner = userRepository.findById(input.userId);
    if (!owner) {
      throw new NotFoundError('Cliente no encontrado.');
    }

    return withTransaction((db) => {
      let cardNumber = generateCardNumber();
      let qrToken = generateQrToken();

      // Ensure generated codes do not collide with existing rows
      while (giftCardRepository.findByCode(qrToken)) {
        qrToken = generateQrToken();
      }
      while (giftCardRepository.findByCode(cardNumber)) {
        cardNumber = generateCardNumber();
      }

      const card = giftCardRepository.createCard(
        {
          userId: owner.id,
          cardNumber,
          qrToken,
          tierName: input.tierName.trim(),
          theme,
          allowedCategory,
          faceValue,
          salePrice,
          giftMessage: input.giftMessage?.trim() || null,
          recipientName: input.recipientName?.trim() || owner.fullName,
          expiresAt: null,
        },
        db,
      );

      giftCardRepository.addTransaction(
        {
          giftCardId: card.id,
          type: 'ISSUE',
          amount: faceValue,
          saleAmount: salePrice,
          balanceAfter: faceValue,
          serviceName: `Emisión ${card.tierName} (${faceValue.toFixed(0)} Bs)`,
          notes:
            salePrice < faceValue
              ? `Precio preferencial cobrado: Bs ${salePrice.toFixed(2)}`
              : `Cobrado: Bs ${salePrice.toFixed(2)}`,
          performedBy: input.performedBy,
        },
        db,
      );

      const { pointsPerBs } = configRepository.getSettings();
      const points = calculateRewardPoints(salePrice, pointsPerBs);
      userRepository.addRewardPoints(owner.id, points, db);

      const details = giftCardRepository.findDetailsById(card.id, db);
      if (!details) {
        throw new NotFoundError('No se pudo cargar la tarjeta recién creada.');
      }
      return details;
    });
  },

  redeemGiftCard(input: {
    giftCardId: string;
    amount: number;
    serviceId?: string | null;
    serviceName: string;
    notes?: string | null;
    performedBy: string;
  }): GiftCardDetails {
    const amount = roundMoney(Number(input.amount));
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError('El monto a cobrar debe ser mayor a 0 Bs.');
    }
    if (!input.serviceName.trim()) {
      throw new ValidationError('Indique el servicio o concepto del cobro.');
    }

    return withTransaction((db) => {
      const card = giftCardRepository.findById(input.giftCardId, db);
      if (!card) {
        throw new NotFoundError('Gift Card no encontrada.');
      }
      if (card.status !== 'ACTIVE') {
        throw new CardInactiveError(card.status);
      }

      const effectiveAllowedCategory =
        card.allowedCategory ?? getAllowedCategoryForTheme(card.theme);
      if (effectiveAllowedCategory) {
        const matchedService = input.serviceId
          ? serviceRepository.findById(input.serviceId, db)
          : serviceRepository.findByName(input.serviceName, db);

        if (!matchedService) {
          throw new ValidationError(
            `Esta tarjeta es exclusiva para servicios de "${effectiveAllowedCategory}". Selecciona un servicio válido de esa categoría en el catálogo.`,
          );
        }

        if (
          matchedService.category.trim().toLowerCase() !==
          effectiveAllowedCategory.trim().toLowerCase()
        ) {
          throw new ValidationError(
            `Esta tarjeta es exclusiva para "${effectiveAllowedCategory}" y no puede usarse en "${matchedService.name}" (${matchedService.category}).`,
          );
        }
      }

      if (card.balance < amount) {
        throw new InsufficientBalanceError(card.balance, amount);
      }

      const nextBalance = roundMoney(card.balance - amount);
      const nextStatus: GiftCardStatus = nextBalance <= 0 ? 'DEPLETED' : 'ACTIVE';

      giftCardRepository.updateBalanceAndStatus(card.id, nextBalance, nextStatus, db);

      giftCardRepository.addTransaction(
        {
          giftCardId: card.id,
          type: 'REDEEM',
          amount,
          saleAmount: 0,
          balanceAfter: nextBalance,
          serviceName: input.serviceName.trim(),
          notes: input.notes?.trim() || null,
          performedBy: input.performedBy,
        },
        db,
      );

      const { pointsPerBs } = configRepository.getSettings();
      const points = calculateRewardPoints(amount, pointsPerBs);
      userRepository.addRewardPoints(card.userId, points, db);

      const details = giftCardRepository.findDetailsById(card.id, db);
      if (!details) {
        throw new NotFoundError('Gift Card no encontrada después del cobro.');
      }
      return details;
    });
  },

  topUpGiftCard(input: {
    giftCardId: string;
    faceValue: number;
    salePrice: number;
    notes?: string | null;
    performedBy: string;
  }): GiftCardDetails {
    const faceValue = roundMoney(Number(input.faceValue));
    const salePrice = roundMoney(Number(input.salePrice));

    if (!Number.isFinite(faceValue) || faceValue <= 0) {
      throw new ValidationError('El saldo a recargar debe ser mayor a 0 Bs.');
    }
    if (!Number.isFinite(salePrice) || salePrice < 0) {
      throw new ValidationError('El precio cobrado no puede ser negativo.');
    }

    return withTransaction((db) => {
      const card = giftCardRepository.findById(input.giftCardId, db);
      if (!card) {
        throw new NotFoundError('Gift Card no encontrada.');
      }
      if (card.status === 'SUSPENDED') {
        throw new CardInactiveError(card.status);
      }

      const nextBalance = roundMoney(card.balance + faceValue);
      giftCardRepository.updateBalanceAndStatus(card.id, nextBalance, 'ACTIVE', db);

      giftCardRepository.addTransaction(
        {
          giftCardId: card.id,
          type: 'TOPUP',
          amount: faceValue,
          saleAmount: salePrice,
          balanceAfter: nextBalance,
          serviceName: `Recarga de saldo (+${faceValue.toFixed(0)} Bs)`,
          notes:
            input.notes?.trim() ||
            `Cobrado en recepción: Bs ${salePrice.toFixed(2)}`,
          performedBy: input.performedBy,
        },
        db,
      );

      const { pointsPerBs } = configRepository.getSettings();
      const points = calculateRewardPoints(salePrice, pointsPerBs);
      userRepository.addRewardPoints(card.userId, points, db);

      const details = giftCardRepository.findDetailsById(card.id, db);
      if (!details) {
        throw new NotFoundError('Gift Card no encontrada después de recargar.');
      }
      return details;
    });
  },

  updateStatus(giftCardId: string, status: GiftCardStatus): GiftCardDetails {
    if (status !== 'ACTIVE' && status !== 'SUSPENDED') {
      throw new ValidationError('Estado de tarjeta no válido.');
    }

    const card = giftCardRepository.findById(giftCardId);
    if (!card) {
      throw new NotFoundError('Gift Card no encontrada.');
    }

    const nextStatus: GiftCardStatus =
      status === 'ACTIVE' && card.balance <= 0 ? 'DEPLETED' : status;

    giftCardRepository.updateStatus(giftCardId, nextStatus);
    const updated = giftCardRepository.findDetailsById(giftCardId);
    if (!updated) {
      throw new NotFoundError('Gift Card no encontrada.');
    }
    return updated;
  },

  lookupByCode(code: string): GiftCardDetails {
    if (!code.trim()) {
      throw new ValidationError('Ingrese o escanee un código QR o número de tarjeta.');
    }
    const card = giftCardRepository.findByCode(code);
    if (!card) {
      throw new NotFoundError('No se encontró ninguna Gift Card con ese código.');
    }
    return card;
  },
};
