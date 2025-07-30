// ===============================================
// ANOMALY TYPES
// ===============================================

/**
 * Enumeração dos tipos de anomalias do sistema
 * Define as diferentes categorias de problemas que podem afetar a iluminação
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { AnomalyType } from '~/constants/anomaly';
 *
 * const anomaly = AnomalyType.POWER_OUTAGE;
 * const isPowerIssue = anomaly === AnomalyType.POWER_OUTAGE;
 * ```
 */
export enum AnomalyType {
  /** Falta de energia elétrica - problemas no fornecimento de energia */
  POWER_OUTAGE = '1',

  /** Fenômeno natural - causas ambientais (chuva, vento, etc.) */
  NATURAL_PHENOMENON = '2',
}

/**
 * Labels de exibição para cada tipo de anomalia
 * Utilizados em interfaces de usuário e relatórios de manutenção
 *
 * @constant
 */
export const ANOMALY_TYPE_LABELS = {
  [AnomalyType.POWER_OUTAGE]: 'Falta de energia elétrica',
  [AnomalyType.NATURAL_PHENOMENON]: 'Fenômeno natural',
} as const;

// ===============================================
// UI COMPONENTS CONFIGURATION
// ===============================================

/**
 * Opções formatadas para componentes de seleção de tipos de anomalia
 * Utilizado em filtros de mapa e sistemas de monitoramento
 *
 * @constant
 *
 * @example
 * ```typescript
 * <Select options={ANOMALY_TYPE_OPTIONS} />
 * ```
 */
export const ANOMALY_TYPE_OPTIONS = [
  {
    label: ANOMALY_TYPE_LABELS[AnomalyType.POWER_OUTAGE],
    value: AnomalyType.POWER_OUTAGE,
  },
  {
    label: ANOMALY_TYPE_LABELS[AnomalyType.NATURAL_PHENOMENON],
    value: AnomalyType.NATURAL_PHENOMENON,
  },
];
