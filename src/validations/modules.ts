import { z } from 'zod';

export const createSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório'),
});

export const updateSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
