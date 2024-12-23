import { z } from 'zod';

export const createSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  component_type_id: z.number().int().positive('Tipo de Componente inválido'),
});

export const updateSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  component_type_id: z.number().int().positive('Tipo de Componente inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
