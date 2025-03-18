import { z } from 'zod';

const positiveInt = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número inteiro positivo',
  })
  .int('Este campo deve ser um número inteiro positivo')
  .positive('Este campo deve ser um número inteiro positivo');

const positiveIntMax100 = positiveInt.max(100, 'Este campo deve ser no máximo 100');

export const createSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  dimming_periods: z
    .array(
      z.object({
        time: positiveInt,
        power: positiveIntMax100,
      }),
    )
    .min(1, 'Adicione ao menos um período.'),
});

export const updateSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  functioning_mode: z.string().min(1, 'Modo de funcionamento é obrigatório'),
  confirm_dimming_mismatch: z.boolean(),
  dimming_periods: z
    .array(
      z.object({
        time: positiveInt,
        power: positiveIntMax100,
      }),
    )
    .min(1, 'Adicione ao menos um período.'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
