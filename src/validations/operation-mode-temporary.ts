import { z } from 'zod';

const positiveInt = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número inteiro positivo',
  })
  .int('Este campo deve ser um número inteiro positivo')
  .positive('Este campo deve ser um número inteiro positivo');

const positiveIntMax100 = positiveInt.max(100, 'Este campo deve ser no máximo 100');

const OperationModeTemporarySchema = z
  .object({
    description: z.string().min(1, 'A descrição é obrigatória.'),
    functioning_mode: z.enum(['P', 'L', 'D']),
    date_turn_on: z.coerce.date({
      message: 'A data de início deve ser válida.',
    }),
    date_turn_off: z.coerce.date({
      message: 'A data de término deve ser válida.',
    }),
    time_turn_on: z
      .string()
      .regex(/^\d{2}:\d{2}$/, { message: 'O horário deve estar no formato HH:mm.' }),
    time_turn_off: z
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
      data.functioning_mode !== 'P' || (data.dimming_periods && data.dimming_periods.length > 0),
    {
      message:
        'Para o modo de funcionamento Dimerização, ao menos um período de dimerização deve ser informado.',
      path: ['dimming_periods'],
    },
  );

export const CreateOperationModeTemporarySchema = OperationModeTemporarySchema;

export const UpdateOperationModeTemporarySchema = OperationModeTemporarySchema;
