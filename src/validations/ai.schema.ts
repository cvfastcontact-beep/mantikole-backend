import { z } from 'zod';

export const aiChatSchema = z.object({
  message: z.string().min(1, 'Pesan pertanyaan wajib diisi.').max(2000, 'Pesan maksimal 2000 karakter.'),
  history: z
    .array(
      z.object({
        role: z.string(),
        content: z.string(),
      })
    )
    .max(20)
    .optional(),
});
