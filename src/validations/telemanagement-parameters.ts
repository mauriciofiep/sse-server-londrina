import { z } from 'zod';

const positiveInt = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número inteiro positivo',
  })
  .int('Este campo deve ser um número inteiro positivo')
  .positive('Este campo deve ser um número inteiro positivo');

const TelemanagementSchema = z.object({
  description: z.string().min(1, 'Descrição da configuração é obrigatório'),
  lux_to_turn_off_the_lamp: positiveInt,
  lux_to_turn_on_the_lamp: positiveInt,
  time_to_send_status: positiveInt,
});

export const CreateTelemanagementSchema = TelemanagementSchema;

export const UpdateTelemanagementSchema = TelemanagementSchema.extend({
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
