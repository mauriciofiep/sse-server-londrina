import { z } from 'zod';
import { DIRECTION_VALUES } from '~/constants/point';
import { Status } from '~/constants/status';

// Validação de status reutilizável
export const statusValidation = z
  .number()
  .refine(
    (val) => val === Number(Status.INACTIVE) || val === Number(Status.ACTIVE),
    'Status inválido',
  );

// Validação de direções
export const directionValidation = z.enum(DIRECTION_VALUES as [string, ...string[]], {
  errorMap: () => ({ message: 'Direção inválida' }),
});

// String opcional comum
export const optionalString = z.string().optional().or(z.literal(''));

// Number opcional que aceita null
export const optionalNumber = z.number().optional().nullable();
