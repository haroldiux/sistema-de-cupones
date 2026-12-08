import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getDb } from '@/infrastructure/db/database';
import { normalizeLookupCode } from '@/domain/card-utils';
import type {
  CardTheme,
  GiftCard,
  GiftCardDetails,
  GiftCardStatus,
  GiftCardTransaction,
  RecentTransactionRow,
  TransactionType,
} from '@/domain/types';

interface GiftCardRow {
  id: string;
  user_id: string;
  card_number: string;
  qr_token: string;
  tier_name: string;
  theme: CardTheme;
  allowed_category: string | null;
  face_value: number;
  sale_price: number;
  balance: number;
  status: GiftCardStatus;
  gift_message: string | null;
  recipient_name: string | null;
  expires_at: string | null;
  created_at: string;
}

interface GiftCardJoinedRow extends GiftCardRow {
  owner_username: string;
  owner_full_name: string;
  owner_phone: string | null;
  owner_reward_points: number;
}

interface TransactionRow {
  id: string;
  gift_card_id: string;
  type: TransactionType;
  amount: number;
  sale_amount: number;
  balance_after: number;
  service_name: string | null;
  notes: string | null;
  performed_by: string | null;
  created_at: string;
}

function mapGiftCard(row: GiftCardRow): GiftCard {
  return {
    id: row.id,
    userId: row.user_id,
    cardNumber: row.card_number,
    qrToken: row.qr_token,
    tierName: row.tier_name,
    theme: row.theme,
    allowedCategory: row.allowed_category ?? null,
    faceValue: Number(row.face_value),
    salePrice: Number(row.sale_price),
    balance: Number(row.balance),
    status: row.status,
    giftMessage: row.gift_message,
    recipientName: row.recipient_name,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

function mapTransaction(row: TransactionRow): GiftCardTransaction {
  return {
    id: row.id,
    giftCardId: row.gift_card_id,
    type: row.type,
    amount: Number(row.amount),
    saleAmount: Number(row.sale_amount),
    balanceAfter: Number(row.balance_after),
    serviceName: row.service_name,
    notes: row.notes,
    performedBy: row.performed_by,
    createdAt: row.created_at,
  };
}

export const giftCardRepository = {
  findById(id: string, dbOverride?: DatabaseSync): GiftCard | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM gift_cards WHERE id = ?')
      .get(id) as GiftCardRow | undefined;
    return row ? mapGiftCard(row) : null;
  },

  findDetailsById(id: string, dbOverride?: DatabaseSync): GiftCardDetails | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare(`
        SELECT
          g.*,
          u.username AS owner_username,
          u.full_name AS owner_full_name,
          u.phone AS owner_phone,
          u.reward_points AS owner_reward_points
        FROM gift_cards g
        INNER JOIN users u ON u.id = g.user_id
        WHERE g.id = ?
      `)
      .get(id) as GiftCardJoinedRow | undefined;

    if (!row) return null;

    const txRows = db
      .prepare(
        'SELECT * FROM transactions WHERE gift_card_id = ? ORDER BY created_at DESC',
      )
      .all(row.id) as unknown as TransactionRow[];

    return {
      ...mapGiftCard(row),
      owner: {
        id: row.user_id,
        username: row.owner_username,
        fullName: row.owner_full_name,
        phone: row.owner_phone,
        rewardPoints: Number(row.owner_reward_points),
      },
      transactions: txRows.map(mapTransaction),
    };
  },

  findByCode(rawCode: string): GiftCardDetails | null {
    const normalized = normalizeLookupCode(rawCode);
    if (!normalized) return null;

    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          g.*,
          u.username AS owner_username,
          u.full_name AS owner_full_name,
          u.phone AS owner_phone,
          u.reward_points AS owner_reward_points
        FROM gift_cards g
        INNER JOIN users u ON u.id = g.user_id
        WHERE REPLACE(REPLACE(UPPER(g.qr_token), '-', ''), ' ', '') = ?
           OR REPLACE(REPLACE(UPPER(g.card_number), '-', ''), ' ', '') = ?
        LIMIT 1
      `)
      .all(normalized, normalized) as unknown as GiftCardJoinedRow[];

    const row = rows[0];
    if (!row) return null;

    const txRows = db
      .prepare(
        'SELECT * FROM transactions WHERE gift_card_id = ? ORDER BY created_at DESC',
      )
      .all(row.id) as unknown as TransactionRow[];

    return {
      ...mapGiftCard(row),
      owner: {
        id: row.user_id,
        username: row.owner_username,
        fullName: row.owner_full_name,
        phone: row.owner_phone,
        rewardPoints: Number(row.owner_reward_points),
      },
      transactions: txRows.map(mapTransaction),
    };
  },

  listByUserId(userId: string): GiftCardDetails[] {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          g.*,
          u.username AS owner_username,
          u.full_name AS owner_full_name,
          u.phone AS owner_phone,
          u.reward_points AS owner_reward_points
        FROM gift_cards g
        INNER JOIN users u ON u.id = g.user_id
        WHERE g.user_id = ?
        ORDER BY g.created_at DESC
      `)
      .all(userId) as unknown as GiftCardJoinedRow[];

    return rows.map((row) => {
      const txRows = db
        .prepare(
          'SELECT * FROM transactions WHERE gift_card_id = ? ORDER BY created_at DESC',
        )
        .all(row.id) as unknown as TransactionRow[];

      return {
        ...mapGiftCard(row),
        owner: {
          id: row.user_id,
          username: row.owner_username,
          fullName: row.owner_full_name,
          phone: row.owner_phone,
          rewardPoints: Number(row.owner_reward_points),
        },
        transactions: txRows.map(mapTransaction),
      };
    });
  },

  listAll(): GiftCardDetails[] {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          g.*,
          u.username AS owner_username,
          u.full_name AS owner_full_name,
          u.phone AS owner_phone,
          u.reward_points AS owner_reward_points
        FROM gift_cards g
        INNER JOIN users u ON u.id = g.user_id
        ORDER BY g.created_at DESC
      `)
      .all() as unknown as GiftCardJoinedRow[];

    return rows.map((row) => {
      const txRows = db
        .prepare(
          'SELECT * FROM transactions WHERE gift_card_id = ? ORDER BY created_at DESC LIMIT 20',
        )
        .all(row.id) as unknown as TransactionRow[];

      return {
        ...mapGiftCard(row),
        owner: {
          id: row.user_id,
          username: row.owner_username,
          fullName: row.owner_full_name,
          phone: row.owner_phone,
          rewardPoints: Number(row.owner_reward_points),
        },
        transactions: txRows.map(mapTransaction),
      };
    });
  },

  createCard(
    input: {
      userId: string;
      cardNumber: string;
      qrToken: string;
      tierName: string;
      theme: CardTheme;
      allowedCategory: string | null;
      faceValue: number;
      salePrice: number;
      giftMessage: string | null;
      recipientName: string | null;
      expiresAt: string | null;
    },
    dbOverride?: DatabaseSync,
  ): GiftCard {
    const db = dbOverride ?? getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO gift_cards (
        id, user_id, card_number, qr_token, tier_name, theme, allowed_category,
        face_value, sale_price, balance, status, gift_message, recipient_name, expires_at, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?)
    `).run(
      id,
      input.userId,
      input.cardNumber,
      input.qrToken,
      input.tierName,
      input.theme,
      input.allowedCategory,
      input.faceValue,
      input.salePrice,
      input.faceValue,
      input.giftMessage,
      input.recipientName,
      input.expiresAt,
      createdAt,
    );

    return {
      id,
      userId: input.userId,
      cardNumber: input.cardNumber,
      qrToken: input.qrToken,
      tierName: input.tierName,
      theme: input.theme,
      allowedCategory: input.allowedCategory,
      faceValue: input.faceValue,
      salePrice: input.salePrice,
      balance: input.faceValue,
      status: 'ACTIVE',
      giftMessage: input.giftMessage,
      recipientName: input.recipientName,
      expiresAt: input.expiresAt,
      createdAt,
    };
  },

  updateBalanceAndStatus(
    id: string,
    balance: number,
    status: GiftCardStatus,
    dbOverride?: DatabaseSync,
  ): void {
    const db = dbOverride ?? getDb();
    db.prepare('UPDATE gift_cards SET balance = ?, status = ? WHERE id = ?').run(
      balance,
      status,
      id,
    );
  },

  updateStatus(
    id: string,
    status: GiftCardStatus,
    dbOverride?: DatabaseSync,
  ): void {
    const db = dbOverride ?? getDb();
    db.prepare('UPDATE gift_cards SET status = ? WHERE id = ?').run(status, id);
  },

  addTransaction(
    input: {
      giftCardId: string;
      type: TransactionType;
      amount: number;
      saleAmount: number;
      balanceAfter: number;
      serviceName: string | null;
      notes: string | null;
      performedBy: string | null;
    },
    dbOverride?: DatabaseSync,
  ): GiftCardTransaction {
    const db = dbOverride ?? getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO transactions (
        id, gift_card_id, type, amount, sale_amount, balance_after, service_name, notes, performed_by, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.giftCardId,
      input.type,
      input.amount,
      input.saleAmount,
      input.balanceAfter,
      input.serviceName,
      input.notes,
      input.performedBy,
      createdAt,
    );

    return {
      id,
      giftCardId: input.giftCardId,
      type: input.type,
      amount: input.amount,
      saleAmount: input.saleAmount,
      balanceAfter: input.balanceAfter,
      serviceName: input.serviceName,
      notes: input.notes,
      performedBy: input.performedBy,
      createdAt,
    };
  },

  getAggregates(): {
    totalCollected: number;
    totalFaceValueIssued: number;
    activeBalanceLiability: number;
    totalRedeemed: number;
    activeCardsCount: number;
    totalCardsCount: number;
  } {
    const db = getDb();

    const cardStats = db
      .prepare(`
        SELECT
          COUNT(*) AS total_cards_count,
          COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) AS active_cards_count,
          COALESCE(SUM(CASE WHEN status = 'ACTIVE' THEN balance ELSE 0 END), 0) AS active_balance_liability
        FROM gift_cards
      `)
      .get() as {
      total_cards_count: number;
      active_cards_count: number;
      active_balance_liability: number;
    };

    const txStats = db
      .prepare(`
        SELECT
          COALESCE(SUM(CASE WHEN type IN ('ISSUE', 'TOPUP') THEN sale_amount ELSE 0 END), 0) AS total_collected,
          COALESCE(SUM(CASE WHEN type IN ('ISSUE', 'TOPUP') THEN amount ELSE 0 END), 0) AS total_face_value_issued,
          COALESCE(SUM(CASE WHEN type = 'REDEEM' THEN amount ELSE 0 END), 0) AS total_redeemed
        FROM transactions
      `)
      .get() as {
      total_collected: number;
      total_face_value_issued: number;
      total_redeemed: number;
    };

    return {
      totalCollected: Number(txStats.total_collected),
      totalFaceValueIssued: Number(txStats.total_face_value_issued),
      activeBalanceLiability: Number(cardStats.active_balance_liability),
      totalRedeemed: Number(txStats.total_redeemed),
      activeCardsCount: Number(cardStats.active_cards_count),
      totalCardsCount: Number(cardStats.total_cards_count),
    };
  },

  listRecentTransactions(limit = 15): RecentTransactionRow[] {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          t.*,
          g.card_number,
          g.qr_token,
          g.tier_name,
          u.full_name AS owner_name,
          u.username AS owner_username
        FROM transactions t
        INNER JOIN gift_cards g ON g.id = t.gift_card_id
        INNER JOIN users u ON u.id = g.user_id
        ORDER BY t.created_at DESC
        LIMIT ?
      `)
      .all(limit) as unknown as Array<
      TransactionRow & {
        card_number: string;
        qr_token: string;
        tier_name: string;
        owner_name: string;
        owner_username: string;
      }
    >;

    return rows.map((row) => ({
      ...mapTransaction(row),
      cardNumber: row.card_number,
      qrToken: row.qr_token,
      tierName: row.tier_name,
      ownerName: row.owner_name,
      ownerUsername: row.owner_username,
    }));
  },
};
