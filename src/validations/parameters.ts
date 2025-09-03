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

export const updateSchema = z
  .object({
    id: positiveInt,
    max_selection_points: positiveInt,
    min_points_for_theft_alert: positiveInt,
    min_points_for_anomaly: positiveInt,
    max_temp_operation_time: positiveInt,
    max_command_duration: positiveInt,
    max_connection_loss_time: positiveInt,
    proximity_radius: positiveInt,
    max_modules_firmware_test: positiveInt,
    off_power_min: positiveInt,
    off_power_max: positiveInt,
    on_power_min: positiveInt,
    on_power_max: positiveInt,

    light_on_time: z
      .string()
      .min(1, 'Este campo é obrigatório')
      .regex(timeRegex, 'Formato inválido. Use HH:mm.'),
    light_off_time: z
      .string()
      .min(1, 'Este campo é obrigatório')
      .regex(timeRegex, 'Formato inválido. Use HH:mm.'),
    consider_daylight_saving: z
      .boolean()
      .refine((val) => val === true || val === false, 'Valor inválido'),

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

    manage_anomalies: z.boolean().refine((val) => val === true || val === false, 'Valor inválido'),
    manage_alerts: z.boolean().refine((val) => val === true || val === false, 'Valor inválido'),
    time_consider_on_day: positiveInt,
    time_consider_off_day: positiveInt,
  })
  .refine(
    (data) =>
      // Se NÃO considerar horário de verão, ignore a validação.
      !data.consider_daylight_saving ||
      // Se consider_daylight_saving = true, mas as datas estão nulas/vazias,
      // também ignore. (Você pode trocar a lógica se quiser obrigar datas)
      !data.daylight_saving_start ||
      !data.daylight_saving_end ||
      // Finalmente, se as duas datas existirem, checa se a end >= start
      data.daylight_saving_end.getTime() >= data.daylight_saving_start.getTime(),
    {
      message: 'A data de término do horário de verão não pode ser menor que a data de início.',
      // O path indica em qual campo você quer que apareça a mensagem de erro.
      path: ['daylight_saving_end'],
    },
  );
