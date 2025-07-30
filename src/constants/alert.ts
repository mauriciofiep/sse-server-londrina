// ===============================================
// ALERT TYPES
// ===============================================

/**
 * Enumeração dos tipos de alertas de segurança
 * Define os diferentes status de verificação e ação para alertas de furto
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { AlertType } from '~/constants/alert';
 *
 * const alertStatus = AlertType.UNVERIFIED;
 * const needsVerification = alertStatus === AlertType.UNVERIFIED;
 * ```
 */
export enum AlertType {
  /** Alerta não verificado - requer análise inicial */
  UNVERIFIED = '1',

  /** Furto constatado e mitigado - ação corretiva já implementada */
  CONFIRMED_AND_MITIGATED_THEFT = '2',

  /** Furto constatado e não mitigado - requer ação urgente */
  CONFIRMED_AND_UNMITIGATED_THEFT = '3',

  /** Falso positivo - alerta descartado após verificação */
  FALSE_POSITIVE = '4',
}

/**
 * Labels de exibição para cada tipo de alerta
 * Utilizados em interfaces de usuário, relatórios e filtros
 *
 * @constant
 */
export const ALERT_TYPE_LABELS = {
  [AlertType.UNVERIFIED]: 'Não verificado',
  [AlertType.CONFIRMED_AND_MITIGATED_THEFT]: 'Furto constatado e mitigado',
  [AlertType.CONFIRMED_AND_UNMITIGATED_THEFT]: 'Furto constatado e não mitigado',
  [AlertType.FALSE_POSITIVE]: 'Falso positivo',
} as const;

// ===============================================
// UI COMPONENTS CONFIGURATION
// ===============================================

/**
 * Opções formatadas para componentes de seleção de tipos de alerta
 * Utilizado em filtros de mapa, formulários e relatórios de segurança
 *
 * @constant
 *
 * @example
 * ```typescript
 * <Select options={ALERT_TYPE_OPTIONS} />
 * ```
 */
export const ALERT_TYPE_OPTIONS = [
  {
    label: ALERT_TYPE_LABELS[AlertType.UNVERIFIED],
    value: AlertType.UNVERIFIED,
  },
  {
    label: ALERT_TYPE_LABELS[AlertType.CONFIRMED_AND_MITIGATED_THEFT],
    value: AlertType.CONFIRMED_AND_MITIGATED_THEFT,
  },
  {
    label: ALERT_TYPE_LABELS[AlertType.CONFIRMED_AND_UNMITIGATED_THEFT],
    value: AlertType.CONFIRMED_AND_UNMITIGATED_THEFT,
  },
  {
    label: ALERT_TYPE_LABELS[AlertType.FALSE_POSITIVE],
    value: AlertType.FALSE_POSITIVE,
  },
];

/**
 * Configuração de badges para o componente BadgeCase
 * Define labels e variantes visuais para cada tipo de alerta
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
export const ALERT_BADGE_CASES = {
  [AlertType.UNVERIFIED]: {
    label: ALERT_TYPE_LABELS[AlertType.UNVERIFIED],
    variant: 'secondary',
  },
  [AlertType.CONFIRMED_AND_MITIGATED_THEFT]: {
    label: ALERT_TYPE_LABELS[AlertType.CONFIRMED_AND_MITIGATED_THEFT],
    variant: 'primary',
  },
  [AlertType.CONFIRMED_AND_UNMITIGATED_THEFT]: {
    label: ALERT_TYPE_LABELS[AlertType.CONFIRMED_AND_UNMITIGATED_THEFT],
    variant: 'danger',
  },
  [AlertType.FALSE_POSITIVE]: {
    label: ALERT_TYPE_LABELS[AlertType.FALSE_POSITIVE],
    variant: 'warning',
  },
} as const;
