import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getDb } from '@/infrastructure/db/database';
import type { SalonService } from '@/domain/types';

interface ServiceRow {
  id: string;
  name: string;
  category: string;
  subcategory: string | null;
  duration_minutes: number;
  price: number;
  price_variable: number;
  image_url: string | null;
  description: string | null;
  active: number;
}

function mapService(row: ServiceRow): SalonService {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory ?? null,
    durationMinutes: Number(row.duration_minutes),
    price: Number(row.price),
    priceVariable: Boolean(row.price_variable),
    imageUrl: row.image_url ?? null,
    description: row.description,
    active: Boolean(row.active),
  };
}

export const serviceRepository = {
  listActive(): SalonService[] {
    const db = getDb();
    const rows = db
      .prepare(
        "SELECT * FROM services WHERE active = 1 ORDER BY category ASC, COALESCE(subcategory, '') ASC, price ASC, name ASC",
      )
      .all() as unknown as ServiceRow[];
    return rows.map(mapService);
  },

  findById(id: string, dbOverride?: DatabaseSync): SalonService | null {
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM services WHERE id = ? LIMIT 1')
      .get(id) as ServiceRow | undefined;
    return row ? mapService(row) : null;
  },

  findByName(name: string, dbOverride?: DatabaseSync): SalonService | null {
    const normalized = name.trim().toLowerCase();
    if (!normalized) return null;
    const db = dbOverride ?? getDb();
    const row = db
      .prepare('SELECT * FROM services WHERE LOWER(TRIM(name)) = ? LIMIT 1')
      .get(normalized) as ServiceRow | undefined;
    return row ? mapService(row) : null;
  },

  create(input: {
    name: string;
    category: string;
    subcategory?: string | null;
    durationMinutes: number;
    price: number;
    priceVariable?: boolean;
    imageUrl?: string | null;
    description: string | null;
  }): SalonService {
    const db = getDb();
    const id = randomUUID();
    const subcategory = input.subcategory?.trim() || null;
    const priceVariable = Boolean(input.priceVariable);
    const imageUrl = input.imageUrl?.trim() || null;
    const price = priceVariable ? 0 : input.price;
    db.prepare(`
      INSERT INTO services (
        id, name, category, subcategory, duration_minutes, price, price_variable, image_url, description, active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      input.name.trim(),
      input.category.trim(),
      subcategory,
      Math.max(5, Math.round(input.durationMinutes)),
      price,
      priceVariable ? 1 : 0,
      imageUrl,
      input.description ? input.description.trim() : null,
    );

    return {
      id,
      name: input.name.trim(),
      category: input.category.trim(),
      subcategory,
      durationMinutes: Math.max(5, Math.round(input.durationMinutes)),
      price,
      priceVariable,
      imageUrl,
      description: input.description ? input.description.trim() : null,
      active: true,
    };
  },

  update(
    id: string,
    input: {
      name: string;
      category: string;
      subcategory?: string | null;
      durationMinutes: number;
      price: number;
      priceVariable?: boolean;
      imageUrl?: string | null;
      description: string | null;
      active?: boolean;
    },
  ): SalonService | null {
    const db = getDb();
    const existing = this.findById(id, db);
    if (!existing) return null;

    const cleanName = input.name.trim();
    const cleanCategory = input.category.trim();
    const cleanSubcategory = input.subcategory?.trim() || null;
    const duration = Math.max(5, Math.round(input.durationMinutes));
    const priceVariable = input.priceVariable ?? existing.priceVariable;
    const cleanImageUrl =
      input.imageUrl !== undefined
        ? input.imageUrl?.trim() || null
        : existing.imageUrl;
    const price = priceVariable ? 0 : input.price;
    const cleanDesc = input.description ? input.description.trim() : null;
    const isActive = input.active ?? existing.active;

    db.prepare(`
      UPDATE services
      SET name = ?, category = ?, subcategory = ?, duration_minutes = ?, price = ?, price_variable = ?, image_url = ?, description = ?, active = ?
      WHERE id = ?
    `).run(
      cleanName,
      cleanCategory,
      cleanSubcategory,
      duration,
      price,
      priceVariable ? 1 : 0,
      cleanImageUrl,
      cleanDesc,
      isActive ? 1 : 0,
      id,
    );

    return {
      id,
      name: cleanName,
      category: cleanCategory,
      subcategory: cleanSubcategory,
      durationMinutes: duration,
      price,
      priceVariable,
      imageUrl: cleanImageUrl,
      description: cleanDesc,
      active: isActive,
    };
  },

  remove(id: string): boolean {
    const db = getDb();
    const result = db
      .prepare('UPDATE services SET active = 0 WHERE id = ?')
      .run(id);
    return Number(result.changes) > 0;
  },
};
