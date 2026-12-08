import {
  calculateRewardPoints,
  generateCardNumber,
  generateInviteToken,
  generateQrToken,
  roundMoney,
} from '@/domain/card-utils';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '@/domain/errors';
import { CARD_THEME_IDS, getAllowedCategoryForTheme } from '@/config/brand';
import type {
  CardTheme,
  GiftCardDetails,
  GiftInvite,
  PublicGiftInvite,
  User,
} from '@/domain/types';
import { hashPassword } from '@/infrastructure/auth/crypto';
import { withTransaction } from '@/infrastructure/db/database';
import { configRepository } from '@/infrastructure/repositories/config-repository';
import { giftCardRepository } from '@/infrastructure/repositories/gift-card-repository';
import { giftInviteRepository } from '@/infrastructure/repositories/gift-invite-repository';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const giftInviteService = {
  createInvite(input: {
    tierName: string;
    theme: CardTheme;
    faceValue: number;
    salePrice: number;
    senderName?: string | null;
    recipientName?: string | null;
    giftMessage?: string | null;
    createdBy: string;
  }): GiftInvite {
    const faceValue = roundMoney(Number(input.faceValue));
    const salePrice = roundMoney(Number(input.salePrice));

    if (!Number.isFinite(faceValue) || faceValue <= 0) {
      throw new ValidationError(
        'El valor nominal de la tarjeta debe ser mayor a 0 Bs.',
      );
    }
    if (!Number.isFinite(salePrice) || salePrice < 0) {
      throw new ValidationError('El precio de venta no puede ser negativo.');
    }
    if (!input.tierName.trim()) {
      throw new ValidationError('Ingrese un nombre para la tarjeta.');
    }

    const theme: CardTheme = CARD_THEME_IDS.includes(input.theme)
      ? input.theme
      : 'obsidian-gold';
    const allowedCategory = getAllowedCategoryForTheme(theme);

    let token = generateInviteToken();
    while (giftInviteRepository.findByToken(token)) {
      token = generateInviteToken();
    }

    return giftInviteRepository.create({
      token,
      tierName: input.tierName.trim(),
      theme,
      allowedCategory,
      faceValue,
      salePrice,
      senderName: input.senderName?.trim() || null,
      recipientName: input.recipientName?.trim() || null,
      giftMessage: input.giftMessage?.trim() || null,
      createdBy: input.createdBy,
    });
  },

  getPublicInvite(token: string): PublicGiftInvite {
    const invite = giftInviteRepository.findByToken(token);
    if (!invite) {
      throw new NotFoundError('Este enlace de regalo no existe.');
    }
    return {
      token: invite.token,
      tierName: invite.tierName,
      theme: invite.theme,
      allowedCategory:
        invite.allowedCategory ?? getAllowedCategoryForTheme(invite.theme),
      faceValue: invite.faceValue,
      senderName: invite.senderName,
      recipientName: invite.recipientName,
      giftMessage: invite.giftMessage,
      status: invite.status,
    };
  },

  claimInvite(input: {
    token: string;
    fullName: string;
    username: string;
    phone?: string | null;
    password: string;
  }): { user: User; giftCard: GiftCardDetails } {
    const cleanUsername = input.username.trim().toLowerCase();
    const cleanName = input.fullName.trim();

    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      throw new ValidationError(
        'El usuario debe tener entre 3 y 32 caracteres (letras, números, puntos o guiones).',
      );
    }
    if (cleanName.length < 2) {
      throw new ValidationError('Ingrese su nombre completo.');
    }
    if (input.password.length < 4) {
      throw new ValidationError(
        'La contraseña debe tener al menos 4 caracteres.',
      );
    }

    return withTransaction((db) => {
      const invite = giftInviteRepository.findByToken(input.token, db);
      if (!invite) {
        throw new NotFoundError('Este enlace de regalo no existe.');
      }
      if (invite.status === 'CLAIMED') {
        throw new ConflictError(
          'Este enlace de regalo ya fue canjeado anteriormente.',
        );
      }
      if (invite.status === 'CANCELLED') {
        throw new ConflictError('Este enlace de regalo fue cancelado.');
      }

      const existingUser = userRepository.findByUsername(cleanUsername);
      if (existingUser) {
        throw new ConflictError(
          `El usuario "${cleanUsername}" ya está registrado. Elija otro.`,
        );
      }

      const user = userRepository.createUser(
        {
          username: cleanUsername,
          fullName: cleanName,
          phone: input.phone ?? null,
          role: 'CLIENT',
          passwordHash: hashPassword(input.password),
        },
        db,
      );

      let cardNumber = generateCardNumber();
      let qrToken = generateQrToken();
      while (giftCardRepository.findByCode(qrToken)) {
        qrToken = generateQrToken();
      }
      while (giftCardRepository.findByCode(cardNumber)) {
        cardNumber = generateCardNumber();
      }

      const card = giftCardRepository.createCard(
        {
          userId: user.id,
          cardNumber,
          qrToken,
          tierName: invite.tierName,
          theme: invite.theme,
          allowedCategory:
            invite.allowedCategory ?? getAllowedCategoryForTheme(invite.theme),
          faceValue: invite.faceValue,
          salePrice: invite.salePrice,
          giftMessage: invite.giftMessage,
          recipientName: invite.recipientName || cleanName,
          expiresAt: null,
        },
        db,
      );

      giftCardRepository.addTransaction(
        {
          giftCardId: card.id,
          type: 'ISSUE',
          amount: invite.faceValue,
          saleAmount: invite.salePrice,
          balanceAfter: invite.faceValue,
          serviceName: `Activación de Gift Card (${invite.faceValue.toFixed(0)} Bs)`,
          notes: invite.senderName
            ? `Regalo enviado por ${invite.senderName} vía enlace único`
            : 'Activada mediante enlace de regalo único',
          performedBy: invite.createdBy,
        },
        db,
      );

      const { pointsPerBs } = configRepository.getSettings();
      const points = calculateRewardPoints(invite.salePrice, pointsPerBs);
      userRepository.addRewardPoints(user.id, points, db);

      giftInviteRepository.markClaimed(invite.id, user.id, card.id, db);

      const details = giftCardRepository.findDetailsById(card.id, db);
      const updatedUser = userRepository.findById(user.id);
      if (!details || !updatedUser) {
        throw new NotFoundError('No se pudo completar la activación.');
      }

      return { user: updatedUser, giftCard: details };
    });
  },

  cancelInvite(idOrToken: string): GiftInvite {
    const invite =
      giftInviteRepository.findById(idOrToken) ??
      giftInviteRepository.findByToken(idOrToken);
    if (!invite) {
      throw new NotFoundError('Enlace de regalo no encontrado.');
    }
    if (invite.status !== 'PENDING') {
      throw new ConflictError(
        'Solo se pueden cancelar enlaces que aún están pendientes.',
      );
    }

    giftInviteRepository.updateStatus(invite.id, 'CANCELLED');
    const updated = giftInviteRepository.findById(invite.id);
    if (!updated) {
      throw new NotFoundError('Enlace de regalo no encontrado.');
    }
    return updated;
  },
};
