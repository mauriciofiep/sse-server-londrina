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
    consumer_unit_code: z.number().min(1, 'Código da unidade consumidora é obrigatório').optional(),

    /** Tipo do ponto de iluminação */
    point_type: z
      .string({ required_error: 'O tipo do ponto é obrigatório.' })
      .min(1, { message: 'O tipo do ponto é obrigatório.' }),

    /** Foto do ponto de iluminação */
    photo_lighting_point: z
      .custom<File>((val) => val instanceof File, {
        message: 'Arquivo inválido. Por favor, selecione uma imagem.',
      })
      .refine(
        (file) => !file || file.size <= MAX_FILE_SIZE_BYTES,
        `O tamanho máximo é de ${MAX_FILE_SIZE_MB}MB.`,
      )
      .refine(
        (file) => !file || ACCEPTED_IMAGE_MIME_TYPES.includes(file.type),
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
  })
  .refine(
    (data) =>
      !data.is_super || (data.luminaires_count !== null && data.luminaires_count !== undefined),
    {
      message: 'Quantidade de luminárias é obrigatória para pontos super.',
      path: ['luminaires_count'],
    },
  );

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
