import { z } from 'zod';

// Constantes
const MAX_FILE_SIZE_MB: number = 5;
const MAX_FILE_SIZE_BYTES: number = MAX_FILE_SIZE_MB * 1024 * 1024;
const ACCEPTED_IMAGE_MIME_TYPES: string[] = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
const ACCEPTED_IMAGE_EXTENSIONS: string[] = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const DIRECTIONS = ['L', 'O', 'N', 'S'] as const;

// Funções de validação
const isValidLatitude = (latitude: string): boolean => {
  return /^-?([1-8]?[0-9](\.[0-9]+)?|90(\.0+)?)$/.test(latitude);
};

const isValidLongitude = (longitude: string): boolean => {
  return /^-?((1[0-7][0-9])|([1-9]?[0-9]))(\.[0-9]+)?$|^-?180(\.0+)?$/.test(longitude);
};

const isValidDateFormat = (date: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
};

/**
 * Schema para dados do formulário de ponto de iluminação.
 * Valida informações básicas do ponto, localização e componentes associados.
 */
export const LightingPointFormDataSchema = z
  .object({
    /** Etiqueta identificadora do ponto */
    tag: z.number({ message: 'Etiqueta é obrigatória' }).min(1, 'Etiqueta do ponto é obrigatório'),

    /** Código da unidade consumidora */
    consumer_unit_code: z
      .union([z.number().min(1, 'Se for um número, deve ser ≥ 1'), z.null()])
      .transform((val) => (val === null ? '' : val)),

    /** Tipo do ponto de iluminação */
    point_type: z
      .string({ required_error: 'O tipo do ponto é obrigatório.' })
      .min(1, { message: 'O tipo do ponto é obrigatório.' }),

    /** Foto do ponto de iluminação */
    photo_lighting_point: z
      .any() // Permite qualquer tipo inicialmente (string, File, null)
      .refine((file) => {
        // Se for uma string (URL existente) ou nulo, a validação passa.
        if (typeof file === 'string' || !file) {
          return true;
        }
        // Se for um File, aplicamos as validações.
        if (file instanceof File) {
          return file.size <= MAX_FILE_SIZE_BYTES;
        }
        return false; // Rejeita outros tipos
      }, `O tamanho máximo é de ${MAX_FILE_SIZE_MB}MB.`)
      .refine(
        (file) => {
          if (typeof file === 'string' || !file) {
            return true;
          }
          if (file instanceof File) {
            return ACCEPTED_IMAGE_MIME_TYPES.includes(file.type);
          }
          return false;
        },
        `Formato de imagem inválido. Aceitos: ${ACCEPTED_IMAGE_EXTENSIONS.join(', ')}.`,
      )
      .optional()
      .nullable(),

    /** Indica se é área de risco para furto de fiação */
    is_risk_area_for_wiring_theft: z.boolean().optional(),

    /** Indica se é um ponto super */
    is_super: z.boolean().optional(),

    // Dados de localização
    /** Coordenada de latitude */
    latitude: z
      .string()
      .min(1, 'A latitude é obrigatória.')
      .refine(isValidLatitude, 'Formato de latitude inválido'),

    /** Coordenada de longitude */
    longitude: z
      .string()
      .min(1, 'A longitude é obrigatória.')
      .refine(isValidLongitude, 'Formato de longitude inválido'),

    /** Região */
    region: z.string().nullable().optional(),

    /** Logradouro */
    public_place: z.string().nullable().optional(),

    /** Número do endereço */
    number: z.coerce.number().nullable().optional(),

    /** Bairro */
    neighborhood: z.string().nullable().optional(),

    /** Código postal (CEP) */
    postal_code: z.coerce.number().nullable().optional(),

    /** ID da cidade */
    city_id: z.number().nullable().optional(),

    /** ID do estado */
    state_id: z.number().nullable().optional(),

    /** Observações adicionais */
    observation: z.string().nullable().optional(),

    /** ID do grupo */
    group_id: z.number().nullable().optional(),

    /** Quantidade de luminárias */
    luminaires_count: z
      .number()
      .positive('A quantidade de luminárias deve ser maior que zero.')
      .nullable()
      .optional(),

    off_power_min: z
      .number()
      .min(0, 'Valor mínimo permitido: 0%')
      .max(100, 'Valor máximo permitido: 100%')
      .optional()
      .nullable(),

    off_power_max: z
      .number()
      .min(0, 'Valor mínimo permitido: 0%')
      .max(100, 'Valor máximo permitido: 100%')
      .optional()
      .nullable(),

    /** Limites de potência para ponto ligado */
    on_power_min: z
      .number()
      .min(0, 'Valor mínimo permitido: 0%')
      .max(150, 'Valor máximo permitido: 150%')
      .optional()
      .nullable(),

    on_power_max: z
      .number()
      .min(0, 'Valor mínimo permitido: 0%')
      .max(150, 'Valor máximo permitido: 150%')
      .optional()
      .nullable(),
  })
  .refine(
    (data) =>
      !data.is_super || (data.luminaires_count !== null && data.luminaires_count !== undefined),
    {
      message: 'Quantidade de luminárias é obrigatória para pontos super.',
      path: ['luminaires_count'],
    },
  )
  .superRefine((data, ctx) => {
    if (data.point_type === 'C') {
      const { off_power_min, off_power_max, on_power_min, on_power_max } = data;

      // Valida o intervalo de potência para o estado "desligada"
      const offMinProvided = off_power_min != null;
      const offMaxProvided = off_power_max != null;

      if (offMinProvided && !offMaxProvided) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valor máximo é obrigatório se o mínimo for informado.',
          path: ['off_power_max'],
        });
      } else if (!offMinProvided && offMaxProvided) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valor mínimo é obrigatório se o máximo for informado.',
          path: ['off_power_min'],
        });
      } else if (offMinProvided && offMaxProvided && off_power_min > off_power_max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'O valor mínimo não pode ser maior que o máximo.',
          path: ['off_power_min'],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'O valor máximo não pode ser menor que o mínimo.',
          path: ['off_power_max'],
        });
      }

      // Valida o intervalo de potência para o estado "ligada"
      const onMinProvided = on_power_min != null;
      const onMaxProvided = on_power_max != null;

      if (onMinProvided && !onMaxProvided) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valor máximo é obrigatório se o mínimo for informado.',
          path: ['on_power_max'],
        });
      } else if (!onMinProvided && onMaxProvided) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valor mínimo é obrigatório se o máximo for informado.',
          path: ['on_power_min'],
        });
      } else if (onMinProvided && onMaxProvided && on_power_min > on_power_max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'O valor mínimo não pode ser maior que o máximo.',
          path: ['on_power_min'],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'O valor máximo não pode ser menor que o mínimo.',
          path: ['on_power_max'],
        });
      }
    }
  });

/**
 * Schema base para componentes do sistema.
 * Define propriedades comuns a todos os tipos de componentes.
 */
const baseComponentSchema = z.object({
  /** Indica se o componente será reutilizado */
  is_reuse: z.boolean().default(false),

  /** Data de instalação do componente */
  installation_date: z
    .string()
    .refine(isValidDateFormat, 'Formato de data inválido (YYYY-MM-DD)')
    .nullable(),

  /** ID do pivot associado */
  pivot_id: z.number().optional(),
});

/**
 * Schema para Módulo de Telegestão.
 * Valida dados específicos de módulos de gerenciamento remoto.
 */
const moduleSchema = baseComponentSchema.extend({
  component_type: z.literal('module'),
  remote_management_module_id: z.number().min(1, 'Selecione um módulo'),
  luminaire_model_id: z
    .number()
    .optional()
    .nullable()
    .transform((val) => (val === undefined ? null : val)),
  pivot_luminaire_model_id: z.number().optional().nullable(),
});

/**
 * Schema para Gateway.
 * Valida dados específicos de gateways de comunicação.
 */
const gatewaySchema = baseComponentSchema.extend({
  component_type: z.literal('gateway'),
  gateway_id: z.number().min(1, 'Selecione um gateway'),
});

/**
 * Schema para Luminária.
 * Valida dados específicos de luminárias e sua configuração.
 */
const luminaireSchema = baseComponentSchema.extend({
  component_type: z.literal('luminaire'),
  luminaire_model_id: z.number({ message: 'Campo obrigatório' }).min(1, 'Selecione um modelo'),
  direction: z
    .enum(DIRECTIONS)
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? null : val)),
  remote_management_module_id: z
    .number()
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? null : val)),
});

/**
 * Schema para Componentes genéricos.
 * Valida dados de outros tipos de componentes do sistema.
 */
const componentsSchema = baseComponentSchema.extend({
  component_type: z.literal('components'),
  component_id: z.number({ message: 'Campo obrigatório' }),
});

/**
 * Schema principal para modal de componentes.
 * Utiliza discriminated union para validar diferentes tipos de componentes.
 */
export const componentModalSchema = z.discriminatedUnion(
  'component_type',
  [moduleSchema, gatewaySchema, luminaireSchema, componentsSchema],
  {
    errorMap: (issue, ctx) => {
      if (issue.code === 'invalid_union_discriminator') {
        return { message: 'Campo obrigatório' };
      }
      return { message: ctx.defaultError };
    },
  },
);
