// schemas/updateSchema.ts
import { z } from 'zod';

// Regex para validar o formato "HH:mm"
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Regex para validar o formato "DD/MM"
const dateRegex = /^([0-2]\d|3[01])\/(0\d|1[0-2])$/;

export const updateSchema = z.object({
  id: z.number().int().positive('Este campo deve ser um número inteiro positivo'),
  max_selection_points: z.number().int().positive('Este campo deve ser um número inteiro positivo'),
  min_points_for_theft_alert: z
    .number()
    .int()
    .positive('Este campo deve ser um número inteiro positivo'),
  min_points_for_anomaly: z
    .number()
    .int()
    .positive('Este campo deve ser um número inteiro positivo'),
  max_temp_operation_time: z
    .number()
    .int()
    .positive('Este campo deve ser um número inteiro positivo'),
  max_command_duration: z.number().int().positive('Este campo deve ser um número inteiro positivo'),
  max_connection_loss_time: z
    .number()
    .int()
    .positive('Este campo deve ser um número inteiro positivo'),
  proximity_radius: z.number().int().positive('Este campo deve ser um número inteiro positivo'),

  light_on_time: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),
  light_off_time: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),
  consider_daylight_saving: z.boolean(),
  daylight_saving_start: z.string().regex(dateRegex, 'Formato inválido. Use DD/MM.'),
  daylight_saving_end: z.string().regex(dateRegex, 'Formato inválido. Use DD/MM.'),
  light_on_time_summer: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),
  light_off_time_summer: z.string().regex(timeRegex, 'Formato inválido. Use HH:mm.'),

  manage_anomalies: z.boolean(),
  manage_alerts: z.boolean(),
});
