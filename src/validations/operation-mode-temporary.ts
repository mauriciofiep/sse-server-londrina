import { z } from 'zod';
import { isProgrammedMode } from '~/constants/temporary-module';

const positiveInt = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número inteiro positivo',
  })
  .int('Este campo deve ser um número inteiro positivo')
  .positive('Este campo deve ser um número inteiro positivo');

const dateField = z
  .string()
  .min(1, { message: 'A data é obrigatória.' })
  .transform((val) => {
    const date = new Date(val);
    return date;
  })
  .refine((date) => date instanceof Date && !isNaN(date.getTime()), {
    message: 'A data deve ser válida.',
  });

const positiveIntMax100 = positiveInt.max(100, 'Este campo deve ser no máximo 100');

const OperationModeTemporarySchema = z
  .object({
    description: z.string().min(1, 'A descrição é obrigatória.'),
    functioning_mode: z
      .string({ required_error: 'O modo de funcionamento é obrigatório.' })
      .min(1, { message: 'O modo de funcionamento é obrigatório.' })
      .refine((val) => ['P', 'L', 'D'].includes(val), {
        message: 'Valor inválido para o modo de funcionamento.',
      }),
    date_start: dateField,
    date_end: dateField,
    time_start: z
      .string()
      .regex(/^\d{2}:\d{2}$/, { message: 'O horário deve estar no formato HH:mm.' }),
    time_end: z
      .string()
      .regex(/^\d{2}:\d{2}$/, { message: 'O horário deve estar no formato HH:mm.' }),
    dimming_periods: z
      .array(
        z.object({
          time: positiveInt,
          power: positiveIntMax100,
        }),
      )
      .optional(),
    selected_module_ids: z.array(z.union([z.string(), z.number()])).optional(),
    confirm_dimming_mismatch: z.optional(z.number()),
    remote_management_modules_public_lighting_points: z.array(z.any()).optional(),
  })
  .refine(
    (data) =>
      !isProgrammedMode(data.functioning_mode) ||
      (data.dimming_periods && data.dimming_periods.length > 0),
    {
      message:
        'Para o modo de funcionamento Dimerização, ao menos um período de dimerização deve ser informado.',
      path: ['dimming_periods'],
    },
  );

export const CreateOperationModeTemporarySchema = OperationModeTemporarySchema;

export const UpdateOperationModeTemporarySchema = OperationModeTemporarySchema;
