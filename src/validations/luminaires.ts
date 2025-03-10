// validations/luminaires.ts

import { z } from 'zod';

/*
{
	"model": "Model A5",
	"additional_information": "Description of Model A1",
	"minimum_input_voltage": "100",
	"maximum_input_voltage": "240",
	"minimum_input_current": "0.5",
	"maximum_input_current": "1.5",
	"potency": "50",
	"representative_color": "#000000"
}
*/

const positiveFloat = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número positivo',
  })
  .positive('Este campo deve ser um número positivo');

export const createSchema = z.object({
  model: z.string().min(1, 'Modelo é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  minimum_input_voltage: positiveFloat,
  maximum_input_voltage: positiveFloat,
  minimum_input_current: positiveFloat,
  maximum_input_current: positiveFloat,
  potency: positiveFloat,
  representative_color: z
    .string({
      required_error: 'Este campo é obrigatório',
      invalid_type_error: 'Este campo deve ser uma cor hexadecimal',
    })
    .min(1, 'Cor representativa é obrigatória'),
});

export const updateSchema = z.object({
  model: z.string().min(1, 'Modelo é obrigatório'),
  additional_information: z.string().optional().or(z.literal('')),
  minimum_input_voltage: positiveFloat,
  maximum_input_voltage: positiveFloat,
  minimum_input_current: positiveFloat,
  maximum_input_current: positiveFloat,
  potency: positiveFloat,
  representative_color: z
    .string({
      required_error: 'Este campo é obrigatório',
      invalid_type_error: 'Este campo deve ser uma cor hexadecimal',
    })
    .min(1, 'Cor representativa é obrigatória'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
