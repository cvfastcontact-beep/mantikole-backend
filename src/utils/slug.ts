import { pool } from '../config/db';

/**
 * Generates a URL-safe slug from title and guarantees uniqueness against the target table.
 */
export async function generateUniqueSlug(
  table: 'articles' | 'village_highlights',
  title: string
): Promise<string> {
  const baseSlug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || `${table === 'articles' ? 'warta' : 'potensi'}-${Date.now().toString(36)}`;

  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await pool.query(`SELECT 1 FROM ${table} WHERE slug = $1 LIMIT 1`, [candidate]);
    if (existing.rowCount === 0) {
      return candidate;
    }
    suffix += 1;
    candidate = `${baseSlug}-${Date.now().toString(36).slice(-4)}${suffix > 2 ? suffix : ''}`;
  }
}
