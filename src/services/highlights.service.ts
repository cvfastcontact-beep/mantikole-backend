import { pool } from '../config/db';
import { appCache } from '../utils/cache';
import { generateUniqueSlug } from '../utils/slug';
import { syncKnowledgeVector, deleteKnowledgeVector } from './embedding.service';

export async function fetchHighlights(type?: string, search?: string) {
  const cacheKey = `highlights:list:${type || 'all'}:${search || ''}`;
  const cached = appCache.get<any[]>(cacheKey);
  if (cached) return cached;

  let sql = 'SELECT * FROM village_highlights WHERE 1=1';
  const params: any[] = [];

  if (type && type !== 'all') {
    params.push(type);
    sql += ` AND type = $${params.length}`;
  }

  if (search) {
    params.push(`%${search}%`);
    sql += ` AND (title ILIKE $${params.length} OR short_description ILIKE $${params.length})`;
  }

  sql += ' ORDER BY created_at DESC';
  const result = await pool.query(sql, params);
  const rows = result.rows;

  appCache.set(cacheKey, rows, 120);
  return rows;
}

export async function fetchHighlightDetail(slugOrId: string) {
  const cleanParam = slugOrId.trim();
  const cacheKey = `highlights:detail:${cleanParam}`;
  const cached = appCache.get<any>(cacheKey);
  if (cached) return cached;

  const result = await pool.query(
    'SELECT * FROM village_highlights WHERE id::text = $1 OR slug = $1',
    [cleanParam]
  );

  if (result.rows.length === 0) {
    throw { status: 404, message: 'Data wisata/komoditas tidak ditemukan.' };
  }

  const item = result.rows[0];
  appCache.set(cacheKey, item, 120);
  return item;
}

export async function createHighlight(data: any) {
  const { title, type, short_description, full_description, location_details, latitude, longitude, price_info, gallery_urls } = data;

  if (!title || !type || !short_description || !full_description) {
    throw { status: 400, message: 'Judul, jenis (type), deskripsi singkat, dan deskripsi lengkap wajib diisi.' };
  }

  const slug = await generateUniqueSlug('village_highlights', title);

  const loc = location_details || 'Desa Mantikole, Dolo Barat, Sigi';
  const lat = latitude || -1.0745;
  const lng = longitude || 119.8322;
  const price = price_info || 'Gratis / Sesuai Layanan';
  const gallery = gallery_urls || ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80'];

  const result = await pool.query(
    `INSERT INTO village_highlights (title, slug, type, short_description, full_description, location_details, latitude, longitude, price_info, gallery_urls)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [title, slug, type, short_description, full_description, loc, lat, lng, price, gallery]
  );

  const item = result.rows[0];

  // Auto-sync vector embedding
  syncKnowledgeVector(
    'highlight',
    item.id,
    `${item.title} (${item.type})`,
    `${item.short_description}\n${item.full_description}\nLokasi: ${item.location_details}\nInfo Biaya/Tarif: ${item.price_info}`,
    { type: item.type, slug: item.slug }
  ).catch(() => null);

  appCache.del('highlights:*');
  return item;
}

export async function updateHighlight(id: string, data: any) {
  const { title, type, short_description, full_description, location_details, latitude, longitude, price_info, gallery_urls } = data;

  const result = await pool.query(
    `UPDATE village_highlights SET 
      title = COALESCE($1, title),
      type = COALESCE($2, type),
      short_description = COALESCE($3, short_description),
      full_description = COALESCE($4, full_description),
      location_details = COALESCE($5, location_details),
      latitude = COALESCE($6, latitude),
      longitude = COALESCE($7, longitude),
      price_info = COALESCE($8, price_info),
      gallery_urls = COALESCE($9, gallery_urls),
      updated_at = CURRENT_TIMESTAMP
     WHERE id::text = $10 RETURNING *`,
    [title, type, short_description, full_description, location_details, latitude, longitude, price_info, gallery_urls, id]
  );

  if (result.rows.length === 0) {
    throw { status: 404, message: 'Data wisata/komoditas tidak ditemukan.' };
  }

  const item = result.rows[0];

  // Auto-sync vector embedding
  syncKnowledgeVector(
    'highlight',
    item.id,
    `${item.title} (${item.type})`,
    `${item.short_description}\n${item.full_description}\nLokasi: ${item.location_details}\nInfo Biaya/Tarif: ${item.price_info}`,
    { type: item.type, slug: item.slug }
  ).catch(() => null);

  appCache.del('highlights:*');
  return item;
}

export async function deleteHighlight(id: string) {
  const result = await pool.query('DELETE FROM village_highlights WHERE id::text = $1', [id]);
  if (result.rowCount === 0) {
    throw { status: 404, message: 'Data wisata/komoditas tidak ditemukan.' };
  }

  // Auto-delete vector embedding
  deleteKnowledgeVector('highlight', id).catch(() => null);
  appCache.del('highlights:*');
}
