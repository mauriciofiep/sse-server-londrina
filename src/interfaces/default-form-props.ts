import { z } from 'zod';

export interface DefaultFormProps {
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}
