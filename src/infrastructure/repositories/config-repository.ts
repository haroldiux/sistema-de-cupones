import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { BRAND_CONFIG, getAllowedCategoryForTheme } from '@/config/brand';
import type {
  AppSettings,
  CardTheme,
  GiftCardPackRecord,
  RewardItem,
  RewardItemType,
  RewardRedemption,
  RewardRedemptionStatus,
  RewardTier,
} from '@/domain/types';
import { getDb } from '@/infrastructure/db/database';

interface PackRow {
  id: string;
  tier_name: string;
  face_value: number;
  sale_price: number;
  theme: CardTheme;
  allowed_category: string | null;
  badge: string;
  description: string;
  sort_order: number;
  active: number;
}

interface RewardItemRow {
  id: string;
  name: string;
  description: string | null;
  points_cost: number;
  reward_type: RewardItemType;
  credit_value: number;
  category: string | null;
  active: number;
  created_at: string;
}

interface RedemptionJoinedRow {
  id: string;
  user_id: string;
  user_name?: string;
  username?: string;
  reward_item_id: string;
  reward_name: string;
  points_spent: number;
  voucher_code: string;
  status: RewardRedemptionStatus;
  notes: string | null;
  created_at: string;
}

function mapPack(row: PackRow): GiftCardPackRecord {
  return {
    id: row.id,
    tierName: row.tier_name,
    faceValue: Number(row.face_value),
    salePrice: Number(row.sale_price),
    theme: row.theme,
    allowedCategory: row.allowed_category ?? null,
    badge: row.badge,
    description: row.description,
    sortOrder: Number(row.sort_order),
    active: Boolean(row.active),
  };
}

function mapRewardItem(row: RewardItemRow): RewardItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    pointsCost: Number(row.points_cost),
    rewardType: row.reward_type,
    creditValue: Number(row.credit_value),
    category: row.category,
    active: Boolean(row.active),
    createdAt: row.created_at,
  };
}

function mapRedemption(row: RedemptionJoinedRow): RewardRedemption {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    username: row.username,
    rewardItemId: row.reward_item_id,
    rewardName: row.reward_name,
    pointsSpent: Number(row.points_spent),
    voucherCode: row.voucher_code,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export const configRepository = {
  getSettings(): AppSettings {
    const db = getDb();
    const rows = db
      .prepare('SELECT key, value FROM app_settings')
      .all() as Array<{ key: string; value: string }>;
    const map = new Map(rows.map((r) => [r.key, r.value]));

    const parsedRate = Number(map.get('points_per_bs'));
    const pointsPerBs =
      Number.isFinite(parsedRate) && parsedRate > 0
        ? parsedRate
        : BRAND_CONFIG.pointsPerBs;

    let rewardTiers: RewardTier[] = [...BRAND_CONFIG.rewardTiers];
    const rawTiers = map.get('reward_tiers');
    if (rawTiers) {
      try {
        const parsed = JSON.parse(rawTiers) as RewardTier[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          rewardTiers = parsed
            .map((t) => ({
              name: String(t.name ?? '').trim(),
              minPoints: Math.max(0, Math.round(Number(t.minPoints ?? 0))),
              perk: String(t.perk ?? '').trim(),
            }))
            .filter((t) => t.name.length > 0)
            .sort((a, b) => a.minPoints - b.minPoints);
        }
      } catch {
        // Fallback to default tiers if JSON is malformed
      }
    }

    return {
      pointsPerBs,
      whatsapp: map.get('whatsapp') ?? BRAND_CONFIG.whatsapp,
      address: map.get('address') ?? BRAND_CONFIG.address,
      rewardTiers,
    };
  },

  updateSettings(input: Partial<AppSettings>): AppSettings {
    const db = getDb();
    const upsert = db.prepare(`
      INSERT INTO app_settings (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);

    if (
      input.pointsPerBs !== undefined &&
      Number.isFinite(input.pointsPerBs) &&
      input.pointsPerBs > 0
    ) {
      upsert.run('points_per_bs', String(input.pointsPerBs));
    }
    if (input.whatsapp !== undefined) {
      upsert.run('whatsapp', input.whatsapp.trim());
    }
    if (input.address !== undefined) {
      upsert.run('address', input.address.trim());
    }
    if (input.rewardTiers !== undefined && Array.isArray(input.rewardTiers)) {
      const cleaned = input.rewardTiers
        .map((t) => ({
          name: t.name.trim(),
          minPoints: Math.max(0, Math.round(Number(t.minPoints))),
          perk: t.perk.trim(),
        }))
        .filter((t) => t.name.length > 0)
        .sort((a, b) => a.minPoints - b.minPoints);
      upsert.run('reward_tiers', JSON.stringify(cleaned));
    }

    return this.getSettings();
  },

  listPacks(includeInactive = false): GiftCardPackRecord[] {
    const db = getDb();
    const sql = includeInactive
      ? 'SELECT * FROM gift_card_packs ORDER BY sort_order ASC, sale_price ASC'
      : 'SELECT * FROM gift_card_packs WHERE active = 1 ORDER BY sort_order ASC, sale_price ASC';
    const rows = db.prepare(sql).all() as unknown as PackRow[];
    return rows.map(mapPack);
  },

  createPack(input: {
    tierName: string;
    faceValue: number;
    salePrice: number;
    theme: CardTheme;
    badge: string;
    description: string;
    sortOrder?: number;
  }): GiftCardPackRecord {
    const db = getDb();
    const id = `pack-${randomUUID().slice(0, 8)}`;
    const allowedCategory = getAllowedCategoryForTheme(input.theme);
    const maxRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM gift_card_packs')
      .get() as { max_order: number };
    const sortOrder = input.sortOrder ?? Number(maxRow.max_order) + 1;

    db.prepare(`
      INSERT INTO gift_card_packs (
        id, tier_name, face_value, sale_price, theme, allowed_category,
        badge, description, sort_order, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      input.tierName.trim(),
      input.faceValue,
      input.salePrice,
      input.theme,
      allowedCategory,
      input.badge.trim(),
      input.description.trim(),
      sortOrder,
    );

    return {
      id,
      tierName: input.tierName.trim(),
      faceValue: input.faceValue,
      salePrice: input.salePrice,
      theme: input.theme,
      allowedCategory,
      badge: input.badge.trim(),
      description: input.description.trim(),
      sortOrder,
      active: true,
    };
  },

  updatePack(
    id: string,
    input: {
      tierName: string;
      faceValue: number;
      salePrice: number;
      theme: CardTheme;
      badge: string;
      description: string;
      active?: boolean;
    },
  ): GiftCardPackRecord | null {
    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM gift_card_packs WHERE id = ?')
      .get(id) as PackRow | undefined;
    if (!existing) return null;

    const allowedCategory = getAllowedCategoryForTheme(input.theme);
    const active = input.active ?? Boolean(existing.active);

    db.prepare(`
      UPDATE gift_card_packs
      SET tier_name = ?, face_value = ?, sale_price = ?, theme = ?, allowed_category = ?, badge = ?, description = ?, active = ?
      WHERE id = ?
    `).run(
      input.tierName.trim(),
      input.faceValue,
      input.salePrice,
      input.theme,
      allowedCategory,
      input.badge.trim(),
      input.description.trim(),
      active ? 1 : 0,
      id,
    );

    return {
      id,
      tierName: input.tierName.trim(),
      faceValue: input.faceValue,
      salePrice: input.salePrice,
      theme: input.theme,
      allowedCategory,
      badge: input.badge.trim(),
      description: input.description.trim(),
      sortOrder: Number(existing.sort_order),
      active,
    };
  },

  deletePack(id: string): boolean {
    const db = getDb();
    const res = db
      .prepare('DELETE FROM gift_card_packs WHERE id = ?')
      .run(id);
    return Number(res.changes) > 0;
  },

  listRewardItems(includeInactive = false): RewardItem[] {
    const db = getDb();
    const sql = includeInactive
      ? 'SELECT * FROM reward_items ORDER BY points_cost ASC, name ASC'
      : 'SELECT * FROM reward_items WHERE active = 1 ORDER BY points_cost ASC, name ASC';
    const rows = db.prepare(sql).all() as unknown as RewardItemRow[];
    return rows.map(mapRewardItem);
  },

  findRewardItemById(id: string, dbOverride?: DatabaseSync): RewardItem | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM reward_items WHERE id = ?')
      .get(id) as RewardItemRow | undefined;
    return row ? mapRewardItem(row) : null;
  },

  createRewardItem(input: {
    name: string;
    description: string | null;
    pointsCost: number;
    rewardType: RewardItemType;
    creditValue: number;
    category: string | null;
  }): RewardItem {
    const db = getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const cleanName = input.name.trim();
    const cleanDesc = input.description?.trim() || null;
    const cleanCat = input.category?.trim() || null;
    const pointsCost = Math.max(1, Math.round(input.pointsCost));

    db.prepare(`
      INSERT INTO reward_items (
        id, name, description, points_cost, reward_type, credit_value, category, active, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      id,
      cleanName,
      cleanDesc,
      pointsCost,
      input.rewardType,
      input.creditValue,
      cleanCat,
      createdAt,
    );

    return {
      id,
      name: cleanName,
      description: cleanDesc,
      pointsCost,
      rewardType: input.rewardType,
      creditValue: input.creditValue,
      category: cleanCat,
      active: true,
      createdAt,
    };
  },

  updateRewardItem(
    id: string,
    input: {
      name: string;
      description: string | null;
      pointsCost: number;
      rewardType: RewardItemType;
      creditValue: number;
      category: string | null;
      active?: boolean;
    },
  ): RewardItem | null {
    const db = getDb();
    const existing = this.findRewardItemById(id, db);
    if (!existing) return null;

    const cleanName = input.name.trim();
    const cleanDesc = input.description?.trim() || null;
    const cleanCat = input.category?.trim() || null;
    const pointsCost = Math.max(1, Math.round(input.pointsCost));
    const active = input.active ?? existing.active;

    db.prepare(`
      UPDATE reward_items
      SET name = ?, description = ?, points_cost = ?, reward_type = ?, credit_value = ?, category = ?, active = ?
      WHERE id = ?
    `).run(
      cleanName,
      cleanDesc,
      pointsCost,
      input.rewardType,
      input.creditValue,
      cleanCat,
      active ? 1 : 0,
      id,
    );

    return {
      ...existing,
      name: cleanName,
      description: cleanDesc,
      pointsCost,
      rewardType: input.rewardType,
      creditValue: input.creditValue,
      category: cleanCat,
      active,
    };
  },

  deleteRewardItem(id: string): boolean {
    const db = getDb();
    const res = db
      .prepare('UPDATE reward_items SET active = 0 WHERE id = ?')
      .run(id);
    return Number(res.changes) > 0;
  },

  findRedemptionByCode(
    voucherCode: string,
    dbOverride?: DatabaseSync,
  ): RewardRedemption | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM reward_redemptions WHERE voucher_code = ?')
      .get(voucherCode) as RedemptionJoinedRow | undefined;
    return row ? mapRedemption(row) : null;
  },

  createRedemption(
    input: {
      userId: string;
      rewardItemId: string;
      rewardName: string;
      pointsSpent: number;
      voucherCode: string;
      notes: string | null;
    },
    dbOverride?: DatabaseSync,
  ): RewardRedemption {
    const db = dbOverride ?? getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO reward_redemptions (
        id, user_id, reward_item_id, reward_name, points_spent, voucher_code, status, notes, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)
    `).run(
      id,
      input.userId,
      input.rewardItemId,
      input.rewardName,
      input.pointsSpent,
      input.voucherCode,
      input.notes,
      createdAt,
    );

    return {
      id,
      userId: input.userId,
      rewardItemId: input.rewardItemId,
      rewardName: input.rewardName,
      pointsSpent: input.pointsSpent,
      voucherCode: input.voucherCode,
      status: 'PENDING',
      notes: input.notes,
      createdAt,
    };
  },

  listRedemptionsByUser(userId: string): RewardRedemption[] {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM reward_redemptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
      )
      .all(userId) as unknown as RedemptionJoinedRow[];
    return rows.map(mapRedemption);
  },

  listAllRedemptions(): RewardRedemption[] {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT r.*, u.full_name AS user_name, u.username AS username
        FROM reward_redemptions r
        INNER JOIN users u ON u.id = r.user_id
        ORDER BY r.created_at DESC
        LIMIT 60
      `)
      .all() as unknown as RedemptionJoinedRow[];
    return rows.map(mapRedemption);
  },

  updateRedemptionStatus(
    id: string,
    status: RewardRedemptionStatus,
  ): RewardRedemption | null {
    const db = getDb();
    const res = db
      .prepare('UPDATE reward_redemptions SET status = ? WHERE id = ?')
      .run(status, id);
    if (Number(res.changes) === 0) return null;

    const row = db
      .prepare(`
        SELECT r.*, u.full_name AS user_name, u.username AS username
        FROM reward_redemptions r
        INNER JOIN users u ON u.id = r.user_id
        WHERE r.id = ?
      `)
      .get(id) as RedemptionJoinedRow | undefined;
    return row ? mapRedemption(row) : null;
  },
};
