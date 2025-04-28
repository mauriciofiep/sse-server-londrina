import { z } from 'zod';
import { macRegex } from '~/misc/mac-regex';

export const createGatewaySchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
});

export const updateGatewaySchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
