import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { ALL_GIFT_CARD_PACKS, BRAND_CONFIG } from '@/config/brand';
import { hashPassword } from '@/infrastructure/auth/crypto';

const globalForDb = globalThis as unknown as {
  __lumiereDb?: DatabaseSync;
};

const BLOOM_SKIN_FISIO_SERVICES = [
  {
    name: 'Limpieza facial profunda',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Faciales',
    durationMinutes: 60,
    price: 100,
    imageUrl: '/images/services/fisio-limpieza-facial.webp',
    description:
      'Renueva, purifica y revitaliza la piel eliminando impurezas, células muertas y exceso de sebo.',
  },
  {
    name: 'Plasma rico en plaquetas',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Faciales',
    durationMinutes: 90,
    price: 200,
    imageUrl: '/images/services/fisio-prp-facial.webp',
    description:
      'Bioestimulación autóloga con plasma rico en plaquetas para reparación y regeneración tisular.',
  },
  {
    name: 'PDRN',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Faciales',
    durationMinutes: 90,
    price: 350,
    imageUrl: '/images/services/fisio-pdrn.webp',
    description:
      'Bioestimulación cutánea con polidesoxirribonucleótidos; mejora hidratación, elasticidad y textura.',
  },
  {
    name: 'Drenaje linfático manual',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Corporales',
    durationMinutes: 30,
    price: 80,
    imageUrl: '/images/services/fisio-drenaje-linfatico.webp',
    description:
      'Técnica terapéutica suave y rítmica que reduce retención de líquidos, pesadez y edemas.',
  },
  {
    name: 'Maderoterapia corporal',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Corporales',
    durationMinutes: 30,
    price: 80,
    imageUrl: '/images/services/fisio-maderoterapia.webp',
    description:
      'Masaje con instrumentos de madera para estimular la circulación, modelar la silueta y mejorar la piel.',
  },
  {
    name: 'Paquete Reductivo Essential',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Corporales',
    durationMinutes: 60,
    price: 550,
    imageUrl: '/images/services/fisio-reductivo.webp',
    description:
      'Paquete inicial: 5 sesiones de masaje reductor, 5 de maderoterapia y crema térmica.',
  },
  {
    name: 'Paquete Ultrasonic Body',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Corporales',
    durationMinutes: 60,
    price: 750,
    imageUrl: '/images/services/fisio-ultrasonic.webp',
    description:
      'Paquete combinado: 5 sesiones de ultrasonido, 5 de masaje reductor y 5 de drenaje linfático.',
  },
  {
    name: 'Paquete Bloom Body Intensive',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Corporales',
    durationMinutes: 60,
    price: 1050,
    imageUrl: '/images/services/fisio-bloom-body.webp',
    description:
      'Paquete intensivo: 4 sesiones de mesoterapia, 4 de ultrasonido, 4 de masaje reductor y 4 de drenaje linfático.',
  },
  {
    name: 'Electrocauterización · Paquete Mini',
    category: 'Fisioterapia Estética',
    subcategory: 'Electrocauterización',
    durationMinutes: 60,
    price: 50,
    imageUrl: '/images/services/fisio-electro-mini.webp',
    description:
      '3 a 5 lesiones pequeñas a medianas. Incluye valoración previa y cuidados posteriores.',
  },
  {
    name: 'Electrocauterización · Paquete Medium',
    category: 'Fisioterapia Estética',
    subcategory: 'Electrocauterización',
    durationMinutes: 90,
    price: 100,
    imageUrl: '/images/services/fisio-electro-medium.webp',
    description:
      '6 a 10 lesiones pequeñas a medianas. Incluye valoración previa y cuidados posteriores.',
  },
  {
    name: 'Electrocauterización · Paquete Plus',
    category: 'Fisioterapia Estética',
    subcategory: 'Electrocauterización',
    durationMinutes: 90,
    price: 200,
    imageUrl: '/images/services/fisio-electro-plus.webp',
    description:
      'Lesiones múltiples (10 a 25). Incluye evaluación individual y cuidados posteriores.',
  },
  {
    name: 'PRP capilar',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Capilares',
    durationMinutes: 60,
    price: 200,
    imageUrl: '/images/services/fisio-prp-capilar.webp',
    description:
      'Protocolo regenerativo para fortalecer el folículo piloso y mejorar la calidad del cabello.',
  },
  {
    name: 'Exosoma capilar',
    category: 'Fisioterapia Estética',
    subcategory: 'Tratamientos Capilares',
    durationMinutes: 90,
    price: 350,
    imageUrl: '/images/services/fisio-exosoma-capilar.webp',
    description:
      'Tratamiento avanzado que regenera el cuero cabelludo, fortalece folículos y estimula el crecimiento.',
  },
];

const NAILS_STUDIO_SERVICES = [
  {
    name: 'Manicura',
    category: 'Uñas',
    subcategory: 'Cuidado & Spa',
    durationMinutes: 45,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-manicura.webp',
    description:
      'Limado, cuidado profundo de cutículas, hidratación y acabado impecable. Precio variable según diseño y material.',
  },
  {
    name: 'Pedicura',
    category: 'Uñas',
    subcategory: 'Cuidado & Spa',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-pedicura.webp',
    description:
      'Higiene, exfoliación, hidratación profunda y esmaltado profesional para pies. Precio variable según diseño y material.',
  },
  {
    name: 'Acripie',
    category: 'Uñas',
    subcategory: 'Cuidado & Spa',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-acripie.webp',
    description:
      'Reconstrucción y estilizado con acrílico en uñas de los pies para un acabado uniforme y duradero. Precio variable según material.',
  },
  {
    name: 'Soft Gel',
    category: 'Uñas',
    subcategory: 'Estructuras & Extensiones',
    durationMinutes: 75,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-soft-gel.webp',
    description:
      'Extensiones ligeras de cobertura completa en gel flexible con acabado natural y ultrabrillante. Precio variable según largo y diseño.',
  },
  {
    name: 'Acrílico',
    category: 'Uñas',
    subcategory: 'Estructuras & Extensiones',
    durationMinutes: 90,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-acrilico.webp',
    description:
      'Uñas esculpidas en acrílico de alta resistencia con forma y largo personalizados. Precio variable según largo y material.',
  },
  {
    name: 'Polygel',
    category: 'Uñas',
    subcategory: 'Estructuras & Extensiones',
    durationMinutes: 90,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-polygel.webp',
    description:
      'Técnica híbrida que combina la ligereza del gel con la resistencia del acrílico. Precio variable según diseño y material.',
  },
  {
    name: 'Press-On',
    category: 'Uñas',
    subcategory: 'Estructuras & Extensiones',
    durationMinutes: 45,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-press-on.webp',
    description:
      'Uñas personalizadas listas para lucir con ajuste preciso y acabado de salón. Precio variable según diseño y material.',
  },
  {
    name: 'Builder Gel',
    category: 'Uñas',
    subcategory: 'Refuerzo & Técnica',
    durationMinutes: 75,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-builder-gel.webp',
    description:
      'Gel constructor autonivelante ideal para aportar estructura, fuerza y brillo natural. Precio variable según material.',
  },
  {
    name: 'Kapping',
    category: 'Uñas',
    subcategory: 'Refuerzo & Técnica',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-kapping.webp',
    description:
      'Baño de refuerzo sobre la uña natural para evitar quiebres y prolongar el esmaltado. Precio variable según material.',
  },
  {
    name: 'Dipping',
    category: 'Uñas',
    subcategory: 'Refuerzo & Técnica',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/unas-dipping.webp',
    description:
      'Sistema de esmaltado en polvo de alta durabilidad sin lámpara UV y acabado uniforme. Precio variable según material.',
  },
];

const HAIR_STUDIO_SERVICES = [
  {
    name: 'Corte',
    category: 'Peluquería',
    subcategory: 'Corte & Cuidado',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-corte.webp',
    description:
      'Corte personalizado según forma de rostro y estilo, con acabado profesional.',
  },
  {
    name: 'Hidratación',
    category: 'Peluquería',
    subcategory: 'Corte & Cuidado',
    durationMinutes: 60,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-hidratacion.webp',
    description:
      'Tratamiento nutritivo profundo para devolver suavidad, brillo y vitalidad a la fibra capilar.',
  },
  {
    name: 'Tinte entero',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 240,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-tinte-entero.webp',
    description:
      'Coloración uniforme en todo el cabello con cobertura completa y brillo duradero. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Balayage',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-balayage.webp',
    description:
      'Efecto natural y difuminado con transiciones suaves de luz. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Ombré',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-ombre.webp',
    description:
      'Transición gradual de oscuro a claro con degradado elegante en puntas. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Californiano',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-californiano.webp',
    description:
      'Mechas californianas con degradado luminoso de medios a puntas para un efecto natural soleado. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Contour',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 240,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-contour.webp',
    description:
      'Iluminación en zonas estratégicas del rostro para realzar facciones y aportar luminosidad. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Highlights',
    category: 'Peluquería',
    subcategory: 'Coloración & Iluminación',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-highlights.webp',
    description:
      'Iluminaciones más marcadas y visibles que aportan dimensión y contraste al cabello. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Efecto cana',
    category: 'Peluquería',
    subcategory: 'Transición & Canas',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-efecto-cana.webp',
    description:
      'Transición de cana en todo el cabello con matiz sofisticado y uniforme. Procedimiento de 4 a 6 horas.',
  },
  {
    name: 'Camuflaje de cana',
    category: 'Peluquería',
    subcategory: 'Transición & Canas',
    durationMinutes: 300,
    price: 0,
    priceVariable: true,
    imageUrl: '/images/services/pelo-camuflaje-cana.webp',
    description:
      'Babylights dejando sombras de cabello natural para integrar las canas de forma sutil. Procedimiento de 4 a 6 horas.',
  },
];

function syncBloomSkinCatalog(db: DatabaseSync): void {
  const totalRow = db.prepare('SELECT COUNT(*) AS count FROM services').get() as {
    count: number;
  };
  if (totalRow.count === 0) return;

  const fisioRow = db
    .prepare(
      "SELECT COUNT(*) AS count FROM services WHERE category = 'Fisioterapia Estética'",
    )
    .get() as { count: number };
  if (fisioRow.count > 0) return;

  db.exec('BEGIN');
  try {
    db.exec(
      "DELETE FROM services WHERE category IN ('Facial', 'Spa & Masajes', 'Cejas & Pestañas')",
    );
    db.exec(
      "UPDATE services SET category = 'Peluquería' WHERE category = 'Cabello'",
    );

    const insertService = db.prepare(`
      INSERT INTO services (id, name, category, subcategory, duration_minutes, price, description, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const svc of BLOOM_SKIN_FISIO_SERVICES) {
      insertService.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.subcategory,
        svc.durationMinutes,
        svc.price,
        svc.description,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function syncServiceSubcategories(db: DatabaseSync): void {
  const missingRow = db
    .prepare('SELECT COUNT(*) AS count FROM services WHERE subcategory IS NULL')
    .get() as { count: number };
  if (missingRow.count === 0) return;

  const updateStmt = db.prepare(`
    UPDATE services
    SET subcategory = ?, description = ?
    WHERE name = ? AND subcategory IS NULL
  `);

  db.exec('BEGIN');
  try {
    for (const svc of [
      ...BLOOM_SKIN_FISIO_SERVICES,
      ...NAILS_STUDIO_SERVICES,
      ...HAIR_STUDIO_SERVICES,
    ]) {
      updateStmt.run(svc.subcategory, svc.description, svc.name);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function syncNailsCatalog(db: DatabaseSync): void {
  const totalRow = db.prepare('SELECT COUNT(*) AS count FROM services').get() as {
    count: number;
  };
  if (totalRow.count === 0) return;

  const softGelRow = db
    .prepare(
      "SELECT COUNT(*) AS count FROM services WHERE category = 'Uñas' AND name = 'Soft Gel'",
    )
    .get() as { count: number };
  if (softGelRow.count > 0) return;

  db.exec('BEGIN');
  try {
    db.exec(
      "DELETE FROM services WHERE category = 'Uñas' AND name IN ('Manicura Spa & Gelish', 'Pedicura Deluxe Aromaterapia')",
    );

    const insertService = db.prepare(`
      INSERT INTO services (
        id, name, category, subcategory, duration_minutes, price, price_variable, image_url, description, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const svc of NAILS_STUDIO_SERVICES) {
      insertService.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.subcategory,
        svc.durationMinutes,
        svc.price,
        svc.priceVariable ? 1 : 0,
        svc.imageUrl,
        svc.description,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function syncHairCatalog(db: DatabaseSync): void {
  const totalRow = db.prepare('SELECT COUNT(*) AS count FROM services').get() as {
    count: number;
  };
  if (totalRow.count === 0) return;

  const balayageRow = db
    .prepare(
      "SELECT COUNT(*) AS count FROM services WHERE category = 'Peluquería' AND name = 'Balayage'",
    )
    .get() as { count: number };
  if (balayageRow.count > 0) return;

  db.exec('BEGIN');
  try {
    db.exec(
      "DELETE FROM services WHERE category = 'Peluquería' AND name IN ('Hidratación Capilar Keratina Silk', 'Balayage & Matizado Ceci')",
    );

    const insertService = db.prepare(`
      INSERT INTO services (
        id, name, category, subcategory, duration_minutes, price, price_variable, image_url, description, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const svc of HAIR_STUDIO_SERVICES) {
      insertService.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.subcategory,
        svc.durationMinutes,
        svc.price,
        svc.priceVariable ? 1 : 0,
        svc.imageUrl,
        svc.description,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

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
      subcategory TEXT,
      duration_minutes INTEGER NOT NULL,
      price REAL NOT NULL,
      price_variable INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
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

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gift_card_packs (
      id TEXT PRIMARY KEY,
      tier_name TEXT NOT NULL,
      face_value REAL NOT NULL,
      sale_price REAL NOT NULL,
      theme TEXT NOT NULL,
      allowed_category TEXT,
      badge TEXT NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS reward_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      points_cost INTEGER NOT NULL,
      reward_type TEXT NOT NULL DEFAULT 'SERVICE',
      credit_value REAL NOT NULL DEFAULT 0,
      category TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reward_redemptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      reward_item_id TEXT NOT NULL REFERENCES reward_items(id),
      reward_name TEXT NOT NULL,
      points_spent INTEGER NOT NULL,
      voucher_code TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      notes TEXT,
      created_at TEXT NOT NULL
    );
  `);

  ensureColumn(db, 'gift_cards', 'allowed_category', 'TEXT');
  ensureColumn(db, 'gift_invites', 'allowed_category', 'TEXT');
  ensureColumn(db, 'services', 'subcategory', 'TEXT');
  ensureColumn(db, 'services', 'price_variable', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'services', 'image_url', 'TEXT');
  syncBloomSkinCatalog(db);
  syncServiceSubcategories(db);
  syncNailsCatalog(db);
  syncHairCatalog(db);
  syncServiceImages(db);
  db.exec(
    "UPDATE services SET image_url = REPLACE(image_url, '.png', '.webp') WHERE image_url LIKE '/images/services/%.png'",
  );
  syncMissingHairServices(db);
  seedConfigurableDefaults(db);
}

function syncMissingHairServices(db: DatabaseSync): void {
  const totalRow = db
    .prepare('SELECT COUNT(*) AS count FROM services')
    .get() as { count: number };
  if (totalRow.count === 0) return;

  const existsStmt = db.prepare(
    "SELECT COUNT(*) AS count FROM services WHERE category = 'Peluquería' AND name = ?",
  );
  const insertStmt = db.prepare(`
    INSERT INTO services (
      id, name, category, subcategory, duration_minutes, price, price_variable, image_url, description, active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const svc of HAIR_STUDIO_SERVICES) {
    const row = existsStmt.get(svc.name) as { count: number };
    if (row.count === 0) {
      insertStmt.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.subcategory,
        svc.durationMinutes,
        svc.price,
        svc.priceVariable ? 1 : 0,
        svc.imageUrl,
        svc.description,
      );
    }
  }
}

function syncServiceImages(db: DatabaseSync): void {
  const missingRow = db
    .prepare(
      "SELECT COUNT(*) AS count FROM services WHERE image_url IS NULL OR image_url = ''",
    )
    .get() as { count: number };
  if (missingRow.count === 0) return;

  const updateStmt = db.prepare(`
    UPDATE services
    SET image_url = ?
    WHERE name = ? AND (image_url IS NULL OR image_url = '')
  `);

  db.exec('BEGIN');
  try {
    for (const svc of [
      ...BLOOM_SKIN_FISIO_SERVICES,
      ...NAILS_STUDIO_SERVICES,
      ...HAIR_STUDIO_SERVICES,
    ]) {
      if (svc.imageUrl) {
        updateStmt.run(svc.imageUrl, svc.name);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function seedConfigurableDefaults(db: DatabaseSync): void {
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)',
  );
  insertSetting.run('points_per_bs', String(BRAND_CONFIG.pointsPerBs));
  insertSetting.run('whatsapp', BRAND_CONFIG.whatsapp);
  insertSetting.run('address', BRAND_CONFIG.address);
  insertSetting.run('reward_tiers', JSON.stringify(BRAND_CONFIG.rewardTiers));

  const packCount = db
    .prepare('SELECT COUNT(*) AS count FROM gift_card_packs')
    .get() as { count: number };
  if (packCount.count === 0) {
    const insertPack = db.prepare(`
      INSERT INTO gift_card_packs (
        id, tier_name, face_value, sale_price, theme, allowed_category,
        badge, description, sort_order, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    ALL_GIFT_CARD_PACKS.forEach((pack, index) => {
      insertPack.run(
        pack.id,
        pack.tierName,
        pack.faceValue,
        pack.salePrice,
        pack.theme,
        pack.allowedCategory,
        pack.badge,
        pack.description,
        index,
      );
    });
  }

  const rewardCount = db
    .prepare('SELECT COUNT(*) AS count FROM reward_items')
    .get() as { count: number };
  if (rewardCount.count === 0) {
    const now = new Date().toISOString();
    const insertReward = db.prepare(`
      INSERT INTO reward_items (
        id, name, description, points_cost, reward_type, credit_value, category, active, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    const defaults = [
      {
        name: 'Bono de 25 Bs en saldo',
        description:
          'Descuento directo de 25 Bs aplicable a cualquier servicio o recarga.',
        pointsCost: 100,
        rewardType: 'CREDIT',
        creditValue: 25,
        category: null,
      },
      {
        name: 'Drenaje linfático o Maderoterapia (30 min)',
        description: 'Una sesión individual de 30 minutos en Bloom Skin.',
        pointsCost: 200,
        rewardType: 'SERVICE',
        creditValue: 0,
        category: 'Fisioterapia Estética',
      },
      {
        name: 'Limpieza facial profunda',
        description:
          'Protocolo completo de 60 minutos para renovar y purificar la piel.',
        pointsCost: 250,
        rewardType: 'SERVICE',
        creditValue: 0,
        category: 'Fisioterapia Estética',
      },
      {
        name: 'Bono VIP de 100 Bs en servicios',
        description:
          'Crédito preferencial de 100 Bs para cualquier área del estudio.',
        pointsCost: 350,
        rewardType: 'CREDIT',
        creditValue: 100,
        category: null,
      },
    ];
    for (const item of defaults) {
      insertReward.run(
        randomUUID(),
        item.name,
        item.description,
        item.pointsCost,
        item.rewardType,
        item.creditValue,
        item.category,
        now,
      );
    }
  }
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

    const services: Array<{
      name: string;
      category: string;
      subcategory: string;
      durationMinutes: number;
      price: number;
      priceVariable?: boolean;
      imageUrl?: string | null;
      description: string;
    }> = [
      ...BLOOM_SKIN_FISIO_SERVICES,
      ...NAILS_STUDIO_SERVICES,
      ...HAIR_STUDIO_SERVICES,
    ];

    const insertService = db.prepare(`
      INSERT INTO services (
        id, name, category, subcategory, duration_minutes, price, price_variable, image_url, description, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    for (const svc of services) {
      insertService.run(
        randomUUID(),
        svc.name,
        svc.category,
        svc.subcategory,
        svc.durationMinutes,
        svc.price,
        svc.priceVariable ? 1 : 0,
        svc.imageUrl ?? null,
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
