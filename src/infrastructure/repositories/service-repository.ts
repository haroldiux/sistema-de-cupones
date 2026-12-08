import { randomUUID } from 'node:crypto';
import { getDb } from '@/infrastructure/db/database';
import type { SalonService } from '@/domain/types';

interface ServiceRow {
  id: string;
  name: string;
  category: string;
  duration_minutes: number;
  price: number;
  description: string | null;
  active: number;
}

function mapService(row: ServiceRow): SalonService {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    durationMinutes: Number(row.duration_minutes),
    price: Number(row.price),
    description: row.description,
    active: Boolean(row.active),
  };
}

export const serviceRepository = {
  listActive(): SalonService[] {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM services WHERE active = 1 ORDER BY category ASC, name ASC',
      )
      .all() as unknown as ServiceRow[];
    return rows.map(mapService);
  },

  create(input: {
    name: string;
    category: string;
    durationMinutes: number;
    price: number;
    description: string | null;
  }): SalonService {
    const db = getDb();
    const id = randomUUID();
    db.prepare(`
      INSERT INTO services (id, name, category, duration_minutes, price, description, active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      input.name.trim(),
      input.category.trim(),
      Math.max(5, Math.round(input.durationMinutes)),
      input.price,
      input.description ? input.description.trim() : null,
    );

    return {
      id,
      name: input.name.trim(),
      category: input.category.trim(),
      durationMinutes: Math.max(5, Math.round(input.durationMinutes)),
      price: input.price,
      description: input.description ? input.description.trim() : null,
      active: true,
    };
  },
};
