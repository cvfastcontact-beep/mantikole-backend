import { z } from 'zod';

export const ARTICLE_CATEGORIES = ['Berita', 'Pengumuman', 'Edukasi', 'Pembangunan'] as const;

export const createArticleSchema = z.object({
  title: z.string().min(5, 'Judul artikel minimal 5 karakter').max(255),
  content: z.string().min(10, 'Konten artikel minimal 10 karakter'),
  summary: z.string().optional(),
  category: z.enum(ARTICLE_CATEGORIES, {
    errorMap: () => ({ message: 'Kategori harus Berita, Pengumuman, Edukasi, atau Pembangunan' }),
  }),
  featured_image_url: z.string().optional(),
  is_published: z.boolean().optional(),
});

export const updateArticleSchema = createArticleSchema.partial();
