import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getDb } from '@/infrastructure/db/database';
import type { User, UserRole, UserWithPasswordHash } from '@/domain/types';

interface UserRow {
  id: string;
  username: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  password_hash: string;
  reward_points: number;
  created_at: string;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role,
    rewardPoints: Number(row.reward_points),
    createdAt: row.created_at,
  };
}

function mapUserWithHash(row: UserRow): UserWithPasswordHash {
  return {
    ...mapUser(row),
    passwordHash: row.password_hash,
  };
}

export const userRepository = {
  findByUsername(username: string): UserWithPasswordHash | null {
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM users WHERE LOWER(username) = LOWER(?)')
      .get(username.trim()) as UserRow | undefined;
    return row ? mapUserWithHash(row) : null;
  },

  findById(id: string, dbOverride?: DatabaseSync): User | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;
    return row ? mapUser(row) : null;
  },

  listClients(): Array<User & { activeCardsCount: number; totalBalance: number }> {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT
          u.*,
          COUNT(CASE WHEN g.status = 'ACTIVE' THEN 1 END) AS active_cards_count,
          COALESCE(SUM(CASE WHEN g.status = 'ACTIVE' THEN g.balance ELSE 0 END), 0) AS total_balance
        FROM users u
        LEFT JOIN gift_cards g ON g.user_id = u.id
        WHERE u.role = 'CLIENT'
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `)
      .all() as unknown as Array<
        UserRow & { active_cards_count: number; total_balance: number }
      >;

    return rows.map((row) => ({
      ...mapUser(row),
      activeCardsCount: Number(row.active_cards_count),
      totalBalance: Number(row.total_balance),
    }));
  },

  createUser(
    input: {
      username: string;
      fullName: string;
      phone: string | null;
      role: UserRole;
      passwordHash: string;
    },
    dbOverride?: DatabaseSync,
  ): User {
    const db = dbOverride ?? getDb();
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, username, full_name, phone, role, password_hash, reward_points, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).run(
      id,
      input.username.trim().toLowerCase(),
      input.fullName.trim(),
      input.phone ? input.phone.trim() : null,
      input.role,
      input.passwordHash,
      createdAt,
    );

    return {
      id,
      username: input.username.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      phone: input.phone ? input.phone.trim() : null,
      role: input.role,
      rewardPoints: 0,
      createdAt,
    };
  },

  addRewardPoints(
    userId: string,
    pointsToAdd: number,
    dbOverride?: DatabaseSync,
  ): void {
    if (pointsToAdd <= 0) return;
    const db = dbOverride ?? getDb();
    db.prepare(
      'UPDATE users SET reward_points = reward_points + ? WHERE id = ?',
    ).run(Math.floor(pointsToAdd), userId);
  },

  deductRewardPoints(
    userId: string,
    pointsToDeduct: number,
    dbOverride?: DatabaseSync,
  ): boolean {
    const cost = Math.floor(pointsToDeduct);
    if (cost <= 0) return false;
    const db = dbOverride ?? getDb();
    const res = db
      .prepare(
        'UPDATE users SET reward_points = reward_points - ? WHERE id = ? AND reward_points >= ?',
      )
      .run(cost, userId, cost);
    return Number(res.changes) > 0;
  },

  countClients(): number {
    const db = getDb();
    const row = db
      .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'CLIENT'")
      .get() as { count: number };
    return Number(row.count);
  },
};
