import { z } from 'zod';

export const HIGHLIGHT_TYPES = ['wisata', 'komoditas'] as const;

export const createHighlightSchema = z.object({
  title: z.string().min(2, 'Judul wisata/komoditas minimal 2 karakter').max(150),
  type: z.enum(HIGHLIGHT_TYPES, {
    errorMap: () => ({ message: 'Jenis harus wisata atau komoditas' }),
  }),
  short_description: z.string().min(5, 'Deskripsi singkat minimal 5 karakter'),
  full_description: z.string().min(10, 'Deskripsi lengkap minimal 10 karakter'),
  location_details: z.string().max(255).optional(),
  latitude: z.union([z.number(), z.string()]).optional().transform((val) => (val !== undefined && val !== '' ? Number(val) : undefined)),
  longitude: z.union([z.number(), z.string()]).optional().transform((val) => (val !== undefined && val !== '' ? Number(val) : undefined)),
  price_info: z.string().max(100).optional(),
  gallery_urls: z.array(z.string()).optional(),
});

export const updateHighlightSchema = createHighlightSchema.partial();
