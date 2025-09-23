// ===============================================
// POINT TYPES
// ===============================================

/**
 * Enumeração dos tipos de pontos de iluminação pública
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { PointType } from '~/constants/point';
 *
 * const pointType = PointType.COMMAND;
 * const isCommand = pointType === PointType.COMMAND;
 * ```
 */
export enum PointType {
  /** Ponto viário - para iluminação de ruas e avenidas */
  ROAD = 'V',

  /** Ponto ornamental - para iluminação decorativa */
  ORNAMENTAL = 'O',

  /** Ponto de comando - para controle de outros pontos */
  COMMAND = 'C',

  /** Ponto genérico - para uso geral */
  GENERIC = 'G',
}

/**
 * Labels de exibição para cada tipo de ponto
 * Utilizado em interfaces e relatórios
 *
 * @constant
 */
export const POINT_TYPE_LABELS = {
  [PointType.ROAD]: 'Viário',
  [PointType.ORNAMENTAL]: 'Ornamental',
  [PointType.COMMAND]: 'Comando',
  [PointType.GENERIC]: 'Genérico',
} as const;

/**
 * Retorna o label de exibição para uma direção
 * @param direction - Código da direção (L, O, N, S, C, D)
 * @returns Label de exibição ou o valor original se não encontrado
 */
export const getPointTypeLabel = (type?: string | null): string => {
  if (!type) return '';
  return POINT_TYPE_LABELS[type as PointType] || type;
};

// ===============================================
// POINT TYPE HELPER FUNCTIONS
// ===============================================

/**
 * Verifica se um ponto é do tipo comando
 * Pontos de comando são utilizados para controlar outros pontos de iluminação
 *
 * @param {string} pointType - Tipo do ponto a ser verificado
 * @returns {boolean} True se for um ponto de comando
 *
 * @example
 * ```typescript
 * const isCommand = isCommandPoint('C'); // true
 * const isNotCommand = isCommandPoint('V'); // false
 * ```
 */
export const isCommandPoint = (pointType: string): boolean => pointType === PointType.COMMAND;

/**
 * Verifica se um ponto é do tipo ornamental
 * Pontos ornamentais são utilizados para iluminação decorativa
 *
 * @param {string} pointType - Tipo do ponto a ser verificado
 * @returns {boolean} True se for um ponto ornamental
 */
export const isOrnamentalPoint = (pointType: string): boolean => pointType === PointType.ORNAMENTAL;

/**
 * Verifica se um ponto é do tipo viário
 * Pontos viários são utilizados para iluminação de ruas e avenidas
 *
 * @param {string} pointType - Tipo do ponto a ser verificado
 * @returns {boolean} True se for um ponto viário
 */
export const isRoadPoint = (pointType: string): boolean => pointType === PointType.ROAD;

/**
 * Verifica se um ponto é do tipo genérico
 *
 * @param {string} pointType - Tipo do ponto a ser verificado
 * @returns {boolean} True se for um ponto genérico
 */
export const isGenericPoint = (pointType: string): boolean => pointType === PointType.GENERIC;

/**
 * Opções formatadas para componentes de seleção de tipos de ponto
 *
 * @constant
 */
export const POINT_TYPE_OPTIONS = [
  { label: POINT_TYPE_LABELS[PointType.ROAD], value: PointType.ROAD },
  { label: POINT_TYPE_LABELS[PointType.ORNAMENTAL], value: PointType.ORNAMENTAL },
  { label: POINT_TYPE_LABELS[PointType.COMMAND], value: PointType.COMMAND },
  { label: POINT_TYPE_LABELS[PointType.GENERIC], value: PointType.GENERIC },
];

/**
 * Configuração de badges para o componente BadgeCase
 * Define labels e variantes visuais
 *
 * @constant
 *
 * @example
 * ```typescript
 * <BadgeCase
 *   value={item.status}
 *   cases={ALERT_BADGE_CASES}
 *   nowrap
 * />
 * ```
 */
export const POINT_TYPE_BADGE_CASES = {
  [PointType.ROAD]: {
    label: POINT_TYPE_LABELS[PointType.ROAD],
    variant: 'light',
  },
  [PointType.ORNAMENTAL]: {
    label: POINT_TYPE_LABELS[PointType.ORNAMENTAL],
    variant: 'light',
  },
  [PointType.COMMAND]: {
    label: POINT_TYPE_LABELS[PointType.COMMAND],
    variant: 'light',
  },
  [PointType.GENERIC]: {
    label: POINT_TYPE_LABELS[PointType.GENERIC],
    variant: 'light',
  },
} as const;
// ===============================================
// DIRECTIONS
// ===============================================

/**
 * Enumeração das direções geográficas e regiões administrativas
 * Utilizada para classificação regional dos pontos de iluminação
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { Direction } from '~/constants/point';
 *
 * const region = Direction.CENTRAL;
 * const isEast = region === Direction.EAST;
 * ```
 */
export enum Direction {
  /** Região Leste */
  EAST = 'L',

  /** Região Oeste */
  WEST = 'O',

  /** Região Norte */
  NORTH = 'N',

  /** Região Sul */
  SOUTH = 'S',

  /** Região Central */
  CENTRAL = 'C',

  /** Distritos */
  DISTRICTS = 'D',
}

/**
 * Labels de exibição para cada direção/região
 *
 * @constant
 */
export const DIRECTION_LABELS = {
  [Direction.EAST]: 'Leste',
  [Direction.WEST]: 'Oeste',
  [Direction.NORTH]: 'Norte',
  [Direction.SOUTH]: 'Sul',
  [Direction.CENTRAL]: 'Central',
  [Direction.DISTRICTS]: 'Distritos',
} as const;

/**
 * Retorna o label de exibição para uma direção
 * @param direction - Código da direção (L, O, N, S, C, D)
 * @returns Label de exibição ou o valor original se não encontrado
 */
export const getDirectionLabel = (direction?: string | null): string => {
  if (!direction) return '';
  return DIRECTION_LABELS[direction as Direction] || direction;
};

/**
 * Array com todos os valores válidos de direção
 * Utilizado para validações
 *
 * @constant
 */
export const DIRECTION_VALUES = Object.values(Direction);

// ===============================================
// DIRECTION OPTIONS FOR UI COMPONENTS
// ===============================================

/**
 * Opções para seleção de regiões (inclui todas as direções)
 * Utilizado em filtros e formulários que incluem distritos
 *
 * @constant
 */
export const REGION_OPTIONS = [
  { label: DIRECTION_LABELS[Direction.EAST], value: Direction.EAST },
  { label: DIRECTION_LABELS[Direction.WEST], value: Direction.WEST },
  { label: DIRECTION_LABELS[Direction.NORTH], value: Direction.NORTH },
  { label: DIRECTION_LABELS[Direction.SOUTH], value: Direction.SOUTH },
  { label: DIRECTION_LABELS[Direction.CENTRAL], value: Direction.CENTRAL },
  { label: DIRECTION_LABELS[Direction.DISTRICTS], value: Direction.DISTRICTS },
];

/**
 * Opções para seleção de direções (apenas pontos cardeais)
 * Utilizado em contextos onde apenas direções geográficas são relevantes
 *
 * @constant
 */
export const DIRECTION_OPTIONS = [
  { label: DIRECTION_LABELS[Direction.EAST], value: Direction.EAST },
  { label: DIRECTION_LABELS[Direction.WEST], value: Direction.WEST },
  { label: DIRECTION_LABELS[Direction.NORTH], value: Direction.NORTH },
  { label: DIRECTION_LABELS[Direction.SOUTH], value: Direction.SOUTH },
];
