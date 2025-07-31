// ===============================================
// OCCURRENCE TYPES
// ===============================================

/**
 * Enumeração dos tipos de ocorrências por período
 * Define quando as ocorrências acontecem (diurno/noturno) ou problemas de comunicação
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { OccurrenceType } from '~/constants/occurrence';
 *
 * const type = OccurrenceType.NIGHTTIME;
 * const isNightIssue = type === OccurrenceType.NIGHTTIME;
 * ```
 */
export enum OccurrenceType {
  /** Ocorrência diurna - problemas durante o dia */
  DAYTIME = 'D',

  /** Ocorrência noturna - problemas durante a noite */
  NIGHTTIME = 'N',

  /** Módulo de telegestão sem comunicação - falha de conectividade */
  TELEMANAGEMENT_MODULE_NO_COMM = 'T',

  /** Gateway sem comunicação - falha no gateway de rede */
  GATEWAY_NO_COMM = 'G',
}

/**
 * Labels de exibição para cada tipo de ocorrência
 *
 * @constant
 */
export const OCCURRENCE_TYPE_LABELS = {
  [OccurrenceType.DAYTIME]: 'Diurno',
  [OccurrenceType.NIGHTTIME]: 'Noturno',
  [OccurrenceType.TELEMANAGEMENT_MODULE_NO_COMM]: 'Módulo sem comunicação',
  [OccurrenceType.GATEWAY_NO_COMM]: 'Gateway sem comunicação',
} as const;

/**
 * Opções formatadas para componentes de seleção de tipos de ocorrência
 *
 * @constant
 */
export const OCCURRENCE_TYPE_OPTIONS = [
  {
    label: OCCURRENCE_TYPE_LABELS[OccurrenceType.DAYTIME],
    value: OccurrenceType.DAYTIME,
  },
  {
    label: OCCURRENCE_TYPE_LABELS[OccurrenceType.NIGHTTIME],
    value: OccurrenceType.NIGHTTIME,
  },
  {
    label: OCCURRENCE_TYPE_LABELS[OccurrenceType.TELEMANAGEMENT_MODULE_NO_COMM],
    value: OccurrenceType.TELEMANAGEMENT_MODULE_NO_COMM,
  },
  {
    label: OCCURRENCE_TYPE_LABELS[OccurrenceType.GATEWAY_NO_COMM],
    value: OccurrenceType.GATEWAY_NO_COMM,
  },
];

// ===============================================
// OCCURRENCE SUBTYPES
// ===============================================

/**
 * Enumeração dos subtipos de ocorrências
 * Define o estado específico da luminária durante a ocorrência
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { OccurrenceSubtype } from '~/constants/occurrence';
 *
 * const subtype = OccurrenceSubtype.PARTIALLY_ON;
 * const needsInspection = subtype === OccurrenceSubtype.POSSIBLE_SHORT_CIRCUIT;
 * ```
 */
export enum OccurrenceSubtype {
  /** Luminária ligada - funcionamento normal */
  ON = 'L',

  /** Luminária desligada - sem funcionamento */
  OFF = 'D',

  /** Luminária parcialmente ligada - funcionamento parcial */
  PARTIALLY_ON = 'P',

  /** Possível curto-circuito - requer inspeção técnica urgente */
  POSSIBLE_SHORT_CIRCUIT = 'C',
}

/**
 * Labels de exibição para cada subtipo de ocorrência
 *
 * @constant
 */
export const OCCURRENCE_SUBTYPE_LABELS = {
  [OccurrenceSubtype.ON]: 'Ligada',
  [OccurrenceSubtype.OFF]: 'Desligada',
  [OccurrenceSubtype.PARTIALLY_ON]: 'Parcialmente ligada',
  [OccurrenceSubtype.POSSIBLE_SHORT_CIRCUIT]: 'Possível curto',
} as const;

/**
 * Opções formatadas para componentes de seleção de subtipos de ocorrência
 *
 * @constant
 */
export const OCCURRENCE_SUBTYPE_OPTIONS = [
  {
    label: OCCURRENCE_SUBTYPE_LABELS[OccurrenceSubtype.ON],
    value: OccurrenceSubtype.ON,
  },
  {
    label: OCCURRENCE_SUBTYPE_LABELS[OccurrenceSubtype.OFF],
    value: OccurrenceSubtype.OFF,
  },
  {
    label: OCCURRENCE_SUBTYPE_LABELS[OccurrenceSubtype.PARTIALLY_ON],
    value: OccurrenceSubtype.PARTIALLY_ON,
  },
  {
    label: OCCURRENCE_SUBTYPE_LABELS[OccurrenceSubtype.POSSIBLE_SHORT_CIRCUIT],
    value: OccurrenceSubtype.POSSIBLE_SHORT_CIRCUIT,
  },
];

// ===============================================
// OCCURRENCE STATUS
// ===============================================

/**
 * Enumeração dos status de ocorrências
 * Define o estado do processo de tratamento da ocorrência
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { OccurrenceStatus } from '~/constants/occurrence';
 *
 * const status = OccurrenceStatus.OPEN;
 * const needsAction = status === OccurrenceStatus.OPEN;
 * ```
 */
export enum OccurrenceStatus {
  /** Ocorrência não enviada - ainda no sistema local */
  NOT_SENT = '0',

  /** Ocorrência aberta - aguardando resolução */
  OPEN = '1',

  /** Ocorrência fechada - problema resolvido */
  CLOSED = '2',

  /** Ocorrência cancelada - descartada ou inválida */
  CANCELED = '3',
}

/**
 * Labels de exibição para cada status de ocorrência
 *
 * @constant
 */
export const OCCURRENCE_STATUS_LABELS = {
  [OccurrenceStatus.NOT_SENT]: 'Não enviada',
  [OccurrenceStatus.OPEN]: 'Aberta',
  [OccurrenceStatus.CLOSED]: 'Fechada',
  [OccurrenceStatus.CANCELED]: 'Cancelada',
} as const;

/**
 * Opções formatadas para componentes de seleção de status de ocorrência
 * Utilizado em filtros de relatórios e dashboards de monitoramento
 *
 * @constant
 *
 * @example
 * ```typescript
 * <Select options={OCCURRENCE_STATUS_OPTIONS} />
 * ```
 */
export const OCCURRENCE_STATUS_OPTIONS = [
  {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.NOT_SENT],
    value: OccurrenceStatus.NOT_SENT,
  },
  {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.OPEN],
    value: OccurrenceStatus.OPEN,
  },
  {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.CLOSED],
    value: OccurrenceStatus.CLOSED,
  },
  {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.CANCELED],
    value: OccurrenceStatus.CANCELED,
  },
];

/**
 * Configuração de badges para o componente BadgeCase
 * Define labels e variantes visuais para cada tipo de ocorrencia
 *
 * @constant
 *
 * @example
 * ```typescript
 * <BadgeCase
 *   value={item.status}
 *   cases={OCCURRENCE_STATUS_BADGE_CASES}
 *   nowrap
 * />
 * ```
 */

export const OCCURRENCE_STATUS_BADGE_CASES = {
  [OccurrenceStatus.NOT_SENT]: {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.NOT_SENT],
    variant: 'warning',
  },
  [OccurrenceStatus.OPEN]: {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.OPEN],
    variant: 'primary',
  },
  [OccurrenceStatus.CLOSED]: {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.CLOSED],
    variant: 'danger',
  },
  [OccurrenceStatus.CANCELED]: {
    label: OCCURRENCE_STATUS_LABELS[OccurrenceStatus.CANCELED],
    variant: 'secondary',
  },
} as const;
