import { z } from 'zod';

export const createFaqSchema = z.object({
  question: z.string().min(5, 'Pertanyaan FAQ minimal 5 karakter'),
  answer: z.string().min(5, 'Jawaban FAQ minimal 5 karakter'),
  category: z.string().max(50).optional(),
  order_index: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => (val !== undefined && val !== '' ? Number(val) || 1 : 1)),
});

export const updateFaqSchema = z
  .object({
    question: z.string().min(5, 'Pertanyaan FAQ minimal 5 karakter'),
    answer: z.string().min(5, 'Jawaban FAQ minimal 5 karakter'),
    category: z.string().max(50),
    order_index: z
      .union([z.number(), z.string()])
      .transform((val) => (val !== undefined && val !== '' ? Number(val) || 1 : undefined)),
  })
  .partial();
