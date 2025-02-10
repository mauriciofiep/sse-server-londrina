import { z } from 'zod';

export const createSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  diming_periods: z
    .array(
      z.object({
        time: z.number().int().min(1, 'Tempo é obrigatório e deve ser no mínimo 1'),
        power: z.number().int().min(1, 'Potência é obrigatória e deve ser no mínimo 1'),
      }),
    )
    .min(1, 'Adicione ao menos um período.'),
});

export const updateSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  diming_periods: z
    .array(
      z.object({
        time: z.number().int().min(1, 'Tempo é obrigatório e deve ser no mínimo 1'),
        power: z.number().int().min(1, 'Potência é obrigatória e deve ser no mínimo 1'),
      }),
    )
    .min(1, 'Adicione ao menos um período.'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
