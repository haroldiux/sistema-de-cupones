import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { normalizeLookupCode } from '@/domain/card-utils';
import type {
  CardTheme,
  GiftInvite,
  GiftInviteStatus,
} from '@/domain/types';
import { getDb } from '@/infrastructure/db/database';

interface GiftInviteRow {
  id: string;
  token: string;
  tier_name: string;
  theme: CardTheme;
  allowed_category: string | null;
  face_value: number;
  sale_price: number;
  sender_name: string | null;
  recipient_name: string | null;
  gift_message: string | null;
  status: GiftInviteStatus;
  created_by: string | null;
  claimed_by_user_id: string | null;
  claimed_gift_card_id: string | null;
  claimed_at: string | null;
  created_at: string;
}

function mapInvite(row: GiftInviteRow): GiftInvite {
  return {
    id: row.id,
    token: row.token,
    tierName: row.tier_name,
    theme: row.theme,
    allowedCategory: row.allowed_category ?? null,
    faceValue: Number(row.face_value),
    salePrice: Number(row.sale_price),
    senderName: row.sender_name,
    recipientName: row.recipient_name,
    giftMessage: row.gift_message,
    status: row.status,
    createdBy: row.created_by,
    claimedByUserId: row.claimed_by_user_id,
    claimedGiftCardId: row.claimed_gift_card_id,
    claimedAt: row.claimed_at,
    createdAt: row.created_at,
  };
}

export const giftInviteRepository = {
  create(
    input: {
      token: string;
      tierName: string;
      theme: CardTheme;
      allowedCategory: string | null;
      faceValue: number;
      salePrice: number;
      senderName: string | null;
      recipientName: string | null;
      giftMessage: string | null;
      createdBy: string | null;
    },
    dbOverride?: DatabaseSync,
  ): GiftInvite {
    const db = dbOverride ?? getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO gift_invites (
        id, token, tier_name, theme, allowed_category, face_value, sale_price,
        sender_name, recipient_name, gift_message, status, created_by, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)
    `).run(
      id,
      input.token,
      input.tierName,
      input.theme,
      input.allowedCategory,
      input.faceValue,
      input.salePrice,
      input.senderName,
      input.recipientName,
      input.giftMessage,
      input.createdBy,
      createdAt,
    );

    return {
      id,
      token: input.token,
      tierName: input.tierName,
      theme: input.theme,
      allowedCategory: input.allowedCategory,
      faceValue: input.faceValue,
      salePrice: input.salePrice,
      senderName: input.senderName,
      recipientName: input.recipientName,
      giftMessage: input.giftMessage,
      status: 'PENDING',
      createdBy: input.createdBy,
      claimedByUserId: null,
      claimedGiftCardId: null,
      claimedAt: null,
      createdAt,
    };
  },

  findByToken(rawToken: string, dbOverride?: DatabaseSync): GiftInvite | null {
    const normalized = normalizeLookupCode(rawToken);
    if (!normalized) return null;
    const db = dbOverride ?? getDb();
    const row = db
      .prepare(`
        SELECT * FROM gift_invites
        WHERE REPLACE(REPLACE(UPPER(token), '-', ''), ' ', '') = ?
        LIMIT 1
      `)
      .get(normalized) as GiftInviteRow | undefined;
    return row ? mapInvite(row) : null;
  },

  findById(id: string, dbOverride?: DatabaseSync): GiftInvite | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM gift_invites WHERE id = ?')
      .get(id) as GiftInviteRow | undefined;
    return row ? mapInvite(row) : null;
  },

  listAll(): GiftInvite[] {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM gift_invites ORDER BY created_at DESC')
      .all() as unknown as GiftInviteRow[];
    return rows.map(mapInvite);
  },

  markClaimed(
    id: string,
    userId: string,
    giftCardId: string,
    dbOverride?: DatabaseSync,
  ): void {
    const db = dbOverride ?? getDb();
    const claimedAt = new Date().toISOString();
    db.prepare(`
      UPDATE gift_invites
      SET status = 'CLAIMED',
          claimed_by_user_id = ?,
          claimed_gift_card_id = ?,
          claimed_at = ?
      WHERE id = ?
    `).run(userId, giftCardId, claimedAt, id);
  },

  updateStatus(
    id: string,
    status: GiftInviteStatus,
    dbOverride?: DatabaseSync,
  ): void {
    const db = dbOverride ?? getDb();
    db.prepare('UPDATE gift_invites SET status = ? WHERE id = ?').run(
      status,
      id,
    );
  },

  getPendingTotals(): {
    count: number;
    totalSalePrice: number;
    totalFaceValue: number;
  } {
    const db = getDb();
    const row = db
      .prepare(`
        SELECT
          COUNT(*) AS count,
          COALESCE(SUM(sale_price), 0) AS total_sale_price,
          COALESCE(SUM(face_value), 0) AS total_face_value
        FROM gift_invites
        WHERE status = 'PENDING'
      `)
      .get() as {
      count: number;
      total_sale_price: number;
      total_face_value: number;
    };

    return {
      count: Number(row.count),
      totalSalePrice: Number(row.total_sale_price),
      totalFaceValue: Number(row.total_face_value),
    };
  },
};
