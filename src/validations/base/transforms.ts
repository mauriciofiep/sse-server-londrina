import { z } from 'zod';

// Transformação undefined → null
export const undefinedToNull = <T>(schema: z.ZodType<T>) =>
  schema.transform((val) => (val === undefined ? null : val));

// Transformação para números opcionais com range
export const optionalNumberWithRange = (min: number, max: number) =>
  z
    .union([z.number().min(min).max(max), z.null()])
    .optional()
    .transform((val) => (val === undefined ? null : val));
