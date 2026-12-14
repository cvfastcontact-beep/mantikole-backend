import { pool } from '../config/db';
import { getTodayAiQueryCount } from './ai.service';

const DAY_LABELS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export async function fetchDashboardStats() {
  const [artRes, pendRes, appRes, hlRes, trendRes] = await Promise.all([
    pool.query('SELECT COUNT(*) as count, COALESCE(SUM(views_count), 0) as views FROM articles'),
    pool.query("SELECT COUNT(*) as count FROM letter_requests WHERE status = 'PENDING'"),
    pool.query("SELECT COUNT(*) as count FROM letter_requests WHERE status = 'COMPLETED'"),
    pool.query('SELECT COUNT(*) as count FROM village_highlights'),
    pool.query(`
      SELECT
        EXTRACT(DOW FROM d)::int AS dow,
        COALESCE(COUNT(r.id) FILTER (WHERE r.status = 'PENDING'), 0)::int AS pending,
        COALESCE(COUNT(r.id) FILTER (WHERE r.status = 'COMPLETED'), 0)::int AS completed
      FROM generate_series(
        (NOW() AT TIME ZONE 'Asia/Makassar')::date - INTERVAL '6 days',
        (NOW() AT TIME ZONE 'Asia/Makassar')::date,
        INTERVAL '1 day'
      ) AS d
      LEFT JOIN letter_requests r
        ON (r.created_at AT TIME ZONE 'Asia/Makassar')::date = d::date
      GROUP BY d
      ORDER BY d ASC
    `),
  ]);

  const totalArticles = parseInt(artRes.rows[0].count, 10) || 0;
  const totalViews = parseInt(artRes.rows[0].views, 10) || 0;
  const pendingLetters = parseInt(pendRes.rows[0].count, 10) || 0;
  const approvedLetters = parseInt(appRes.rows[0].count, 10) || 0;
  const totalHighlights = parseInt(hlRes.rows[0].count, 10) || 0;

  const weeklyLetterTrends = trendRes.rows.map((row) => ({
    day: DAY_LABELS_ID[row.dow] || 'Hari',
    pending: Number(row.pending) || 0,
    completed: Number(row.completed) || 0,
  }));

  return {
    total_articles: totalArticles,
    pending_letters: pendingLetters,
    approved_letters: approvedLetters,
    total_highlights: totalHighlights,
    total_website_views: totalViews,
    today_ai_queries: getTodayAiQueryCount(),
    weekly_letter_trends: weeklyLetterTrends,
  };
}
