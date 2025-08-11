import { z } from 'zod';

export const groupFormSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  name: z.string().min(1, 'Nome é obrigatório'),
  group_id: z.number().nullable().optional(),
  operating_mode: z.number({
    required_error: 'Modo de operação é obrigatório',
  }),
  telemanagement_parameter_id: z.number({
    required_error: 'Parâmetro de telegestão é obrigatório',
  }),
  public_lighting_points: z.array(z.number()).default([]),
  apply_telemanagement_parameters_for_subgroups: z.boolean().default(false),
  apply_operation_parameters_for_subgroups: z.boolean().default(false),
});
