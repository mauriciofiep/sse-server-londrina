import { z } from 'zod';

export const createSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  diming_periods: z.array(
    z.object({
      time: z.number().int().min(1, 'Tempo é obrigatório'),
      power: z.number().int().min(1, 'Potência é obrigatória'),
    }),
  ),
});

export const updateSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  diming_periods: z.array(
    z.object({
      time: z.number().int().min(1, 'Tempo é obrigatório'),
      power: z.number().int().min(1, 'Potência é obrigatória'),
    }),
  ),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
