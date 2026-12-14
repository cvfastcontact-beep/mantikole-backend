import { z } from 'zod';

export const createStaffSchema = z.object({
  name: z.string().min(2, 'Nama perangkat desa minimal 2 karakter').max(150),
  role: z.string().min(2, 'Jabatan wajib diisi').max(100),
  desc: z.string().optional().default(''),
  image_url: z.string().optional(),
  order_index: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => (val !== undefined && val !== '' ? Number(val) || 1 : 1)),
});

export const updateStaffSchema = z
  .object({
    name: z.string().min(2, 'Nama perangkat desa minimal 2 karakter').max(150),
    role: z.string().min(2, 'Jabatan wajib diisi').max(100),
    desc: z.string(),
    image_url: z.string(),
    order_index: z
      .union([z.number(), z.string()])
      .transform((val) => (val !== undefined && val !== '' ? Number(val) || 1 : undefined)),
  })
  .partial();
