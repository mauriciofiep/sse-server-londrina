// schemas/updateSchema.ts
import { z } from 'zod';

// Regex para validar o formato "HH:mm"
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const positiveInt = z
  .number({
    required_error: 'Este campo é obrigatório',
    invalid_type_error: 'Este campo deve ser um número inteiro positivo',
  })
  .int('Este campo deve ser um número inteiro positivo')
  .positive('Este campo deve ser um número inteiro positivo');

export const updateSchema = z.object({
  id: positiveInt,
  max_selection_points: positiveInt,
  min_points_for_theft_alert: positiveInt,
  min_points_for_anomaly: positiveInt,
  max_temp_operation_time: positiveInt,
  max_command_duration: positiveInt,
  max_connection_loss_time: positiveInt,
  proximity_radius: positiveInt,

  light_on_time: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),
  light_off_time: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),
  consider_daylight_saving: z.boolean(),

  daylight_saving_start: z.date().nullable().optional(),

  daylight_saving_end: z.date().nullable().optional(),

  light_on_time_summer: z
    .string()
    .regex(timeRegex, 'Formato inválido. Use HH:mm.')
    .nullable()
    .optional(),

  light_off_time_summer: z
    .string()
    .regex(timeRegex, 'Formato inválido. Use HH:mm.')
    .nullable()
    .optional(),

  manage_anomalies: z.boolean(),
  manage_alerts: z.boolean(),
});
