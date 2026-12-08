import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '@/infrastructure/auth/crypto';

const globalForDb = globalThis as unknown as {
  __lumiereDb?: DatabaseSync;
};

function ensureColumn(
  db: DatabaseSync,
  table: string,
  column: string,
  definition: string,
): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      reward_points INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gift_cards (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      card_number TEXT UNIQUE NOT NULL,
      qr_token TEXT UNIQUE NOT NULL,
      tier_name TEXT NOT NULL,
      theme TEXT NOT NULL,
      allowed_category TEXT,
      face_value REAL NOT NULL,
      sale_price REAL NOT NULL,
      balance REAL NOT NULL,
      status TEXT NOT NULL,
      gift_message TEXT,
      recipient_name TEXT,
      expires_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      gift_card_id TEXT NOT NULL REFERENCES gift_cards(id),
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      sale_amount REAL NOT NULL DEFAULT 0,
      balance_after REAL NOT NULL,
      service_name TEXT,
      notes TEXT,
      performed_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS gift_invites (
      id TEXT PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      tier_name TEXT NOT NULL,
      theme TEXT NOT NULL,
      allowed_category TEXT,
      face_value REAL NOT NULL,
      sale_price REAL NOT NULL,
      sender_name TEXT,
      recipient_name TEXT,
      gift_message TEXT,
      status TEXT NOT NULL,
      created_by TEXT REFERENCES users(id),
      claimed_by_user_id TEXT REFERENCES users(id),
      claimed_gift_card_id TEXT REFERENCES gift_cards(id),
      claimed_at TEXT,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumn(db, 'gift_cards', 'allowed_category', 'TEXT');
  ensureColumn(db, 'gift_invites', 'allowed_category', 'TEXT');
}

function seedIfEmpty(db: DatabaseSync): void {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM users').get() as {
    count: number;
  };
  if (countRow.count > 0) return;

  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString();
  const twoDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString();

  const adminId = randomUUID();
  const sofiaId = randomUUID();
  const cardId = randomUUID();

  try {
    db.exec('BEGIN');

    const insertUser = db.prepare(`
      INSERT INTO users (id, username, full_name, phone, role, password_hash, reward_points, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run(
      adminId,
      'admin',
      'Recepción Ceci Beauty Studio',
      '+591 70000001',
      'ADMIN',
      hashPassword('admin123'),
      0,
      earlier,
    );

    insertUser.run(
      sofiaId,
      'sofia',
      'Sofía Mendoza',
      '+591 70012345',
      'CLIENT',
      hashPassword('sofia123'),
      60,
      earlier,
    );

    db.prepare(`
      INSERT INTO gift_cards (
        id, user_id, card_number, qr_token, tier_name, theme,
        face_value, sale_price, balance, status, gift_message, recipient_name, expires_at, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      cardId,
      sofiaId,
      '5892 4810 9234 5018',
      'CECI-RADI-500A',
      'Tarjeta Radiante',
      'obsidian-gold',
      500,
      480,
      380,
      'ACTIVE',
      'Un detalle especial para tu bienestar y cuidado personal.',
      'Sofía Mendoza',
      null,
      earlier,
    );

    const insertTx = db.prepare(`
      INSERT INTO transactions (
        id, gift_card_id, type, amount, sale_amount, balance_after, service_name, notes, performed_by, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertTx.run(
      randomUUID(),
      cardId,
      'ISSUE',
      500,
      480,
      500,
      'Emisión Tarjeta Radiante (500 Bs)',
      'Pago promocional de 480 Bs en recepción',
      adminId,
      earlier,
    );

    insertTx.run(
      randomUUID(),
      cardId,
      'REDEEM',
      120,
      0,
      380,
      'Limpieza Facial Profunda',
      'Sesión con hidratación de ácido hialurónico',
      adminId,
      twoDaysAgo,
    );

    const services = [
      {
        name: 'Limpieza Facial Profunda',
        category: 'Facial',
        durationMinutes: 60,
        price: 120,
        description: 'Exfoliación ultrasónica, extracción suave y mascarilla hidratante.',
      },
      {
        name: 'Hydrafacial Ceci',
        category: 'Facial',
        durationMinutes: 75,
        price: 220,
        description: 'Renovación celular profunda con sueros antioxidantes y terapia LED.',
      },
      {
        name: 'Manicura Spa & Gelish',
        category: 'Uñas',
        durationMinutes: 50,
        price: 85,
        description: 'Limado, cutícula, exfoliación con sales y esmaltado semipermanente.',
      },
      {
        name: 'Pedicura Deluxe Aromaterapia',
        category: 'Uñas',
        durationMinutes: 60,
        price: 110,
        description: 'Baño tibio con esencias botánicas, hidratación y esmaltado.',
      },
      {
        name: 'Masaje Relajante Piedras Calientes',
        category: 'Spa & Masajes',
        durationMinutes: 60,
        price: 160,
        description: 'Alivio muscular integral con aceites esenciales y piedras volcánicas.',
      },
      {
        name: 'Lifting de Pestañas & Diseño de Cejas',
        category: 'Cejas & Pestañas',
        durationMinutes: 55,
        price: 130,
        description: 'Curvatura natural con keratina más perfilado personalizado.',
      },
      {
        name: 'Hidratación Capilar Keratina Silk',
        category: 'Cabello',
        durationMinutes: 70,
        price: 180,
        description: 'Nutrición intensiva de fibra capilar con sellado térmico y brillo.',
      },
      {
        name: 'Balayage & Matizado Ceci',
        category: 'Cabello',
        durationMinutes: 150,
        price: 380,
        description: 'Iluminación personalizada con protección plex y brushing final.',
      },
    ];

    const insertService = db.prepare(`
      INSERT INTO services (id, name, category, duration_minutes, price, description, active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);

    for (const svc of services) {
      insertService.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.durationMinutes,
        svc.price,
        svc.description,
      );
    }

    db.exec('COMMIT');
    void now;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__lumiereDb) {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'salon.db');
    const db = new DatabaseSync(dbPath);
    initializeSchema(db);
    seedIfEmpty(db);
    globalForDb.__lumiereDb = db;
  } else {
    initializeSchema(globalForDb.__lumiereDb);
  }
  return globalForDb.__lumiereDb;
}

export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec('BEGIN');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
