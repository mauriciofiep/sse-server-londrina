import { z } from 'zod';

export const createSchema = z.object({
  model: z.string().min(1, 'Modelo é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  minimum_input_voltage: z.number().int().positive('Tensão de Entrada Mínima inválida'),
  maximum_input_voltage: z.number().int().positive('Tensão de Entrada Máxima inválida'),
  minimum_input_current: z.number().int().positive('Corrente de Entrada Mínima inválida'),
  maximum_input_current: z.number().int().positive('Corrente de Entrada Máxima inválida'),
  potency: z.number().int().positive('Potência inválida'),
  representative_color: z.string().min(1, 'Cor representativa é obrigatória'),
});

export const updateSchema = z.object({
  model: z.string().min(1, 'Modelo é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  minimum_input_voltage: z.number().int().positive('Tensão de Entrada Mínima inválida'),
  maximum_input_voltage: z.number().int().positive('Tensão de Entrada Máxima inválida'),
  minimum_input_current: z.number().int().positive('Corrente de Entrada Mínima inválida'),
  maximum_input_current: z.number().int().positive('Corrente de Entrada Máxima inválida'),
  potency: z.number().int().positive('Potência inválida'),
  representative_color: z.string().min(1, 'Cor representativa é obrigatória'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
