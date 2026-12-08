import { BRAND_CONFIG } from '@/config/brand';

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

function randomTokenSegment(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += TOKEN_ALPHABET[Math.floor(Math.random() * TOKEN_ALPHABET.length)];
  }
  return out;
}

/**
 * Generates a formatted 16-digit salon card number: 5892 XXXX XXXX XXXX.
 */
export function generateCardNumber(): string {
  return `5892 ${randomDigits(4)} ${randomDigits(4)} ${randomDigits(4)}`;
}

/**
 * Generates a compact, readable QR token: CECI-XXXX-XXXX.
 */
export function generateQrToken(): string {
  return `CECI-${randomTokenSegment(4)}-${randomTokenSegment(4)}`;
}

/**
 * Generates a single-use gift invite token: REG-XXXX-XXXX.
 */
export function generateInviteToken(): string {
  return `REG-${randomTokenSegment(4)}-${randomTokenSegment(4)}`;
}

/**
 * Generates a unique reward redemption voucher code: PREM-XXXX-XXXX.
 */
export function generateVoucherCode(): string {
  return `PREM-${randomTokenSegment(4)}-${randomTokenSegment(4)}`;
}

export function normalizeLookupCode(code: string): string {
  return code.trim().toUpperCase().replace(/[\s-]+/g, '');
}

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${BRAND_CONFIG.currency} ${safe.toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateDiscountPercent(faceValue: number, salePrice: number): number {
  if (faceValue <= 0 || salePrice >= faceValue) return 0;
  return Math.round(((faceValue - salePrice) / faceValue) * 100);
}

export function calculateRewardPoints(
  amountInBs: number,
  pointsPerBs: number = BRAND_CONFIG.pointsPerBs,
): number {
  if (!Number.isFinite(amountInBs) || amountInBs <= 0) return 0;
  const safeRate =
    Number.isFinite(pointsPerBs) && pointsPerBs > 0
      ? pointsPerBs
      : BRAND_CONFIG.pointsPerBs;
  return Math.floor(amountInBs * safeRate);
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
