import { z } from 'zod';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export const LightingPointFormDataSchema = z
  .object({
    tag: z.number({ message: 'Etiqueta é obrigatório' }).min(1, 'Etiqueta do ponto é obrigatório'),
    consumer_unit_code: z.number().min(1, 'Etiqueta do ponto é obrigatório').optional(),
    point_type: z
      .string({ required_error: 'O tipo do ponto é obrigatório.' })
      .min(1, { message: 'O tipo do ponto é obrigatório.' }),
    photo_lighting_point: z
      .custom<File>((val) => val instanceof File, {
        message: 'Arquivo inválido. Por favor, selecione uma imagem.',
      })
      .refine(
        (file) => file.size <= MAX_FILE_SIZE_BYTES,
        `O tamanho máximo é de ${MAX_FILE_SIZE_MB}MB.`,
      )
      .refine(
        (file) => ACCEPTED_IMAGE_MIME_TYPES.includes(file.type),
        `Formato de imagem inválido. Aceitos: ${ACCEPTED_IMAGE_EXTENSIONS.join(', ')}.`,
      )
      .optional()
      .nullable(),
    is_risk_area_for_wiring_theft: z.boolean().optional(),
    is_super: z.boolean().optional(),

    latitude: z.string().min(1, 'A latitude é obrigatória.'),
    longitude: z.string().min(1, 'A longitude é obrigatória.'),
    region: z.string().nullable().optional(),
    public_place: z.string().nullable().optional(),
    number: z.coerce.number().nullable().optional(),
    neighborhood: z.string().nullable().optional(),
    postal_code: z.coerce.number().nullable().optional(),
    city_id: z.number().nullable().optional(),
    state_id: z.number().nullable().optional(),
    observation: z.string().nullable().optional(),
    group_id: z.number().nullable().optional(),
    luminaires_count: z
      .number()
      .positive('A quantidade de luminárias deve ser maior que zero.')
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    // Validação condicional para luminaires_count
    if (data.is_super) {
      if (data.luminaires_count === undefined || data.luminaires_count === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Quantidade de luminárias é obrigatória.',
          path: ['luminaires_count'],
        });
      }
    }
  });
