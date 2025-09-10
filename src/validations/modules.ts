import { z } from 'zod';
import { macRegex16 } from '~/misc/mac-regex-16';

export const createSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex16, 'Formato de MAC inválido'),
});

export const updateSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex16, 'Formato de MAC inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
