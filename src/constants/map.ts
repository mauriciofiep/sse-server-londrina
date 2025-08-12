// ===============================================
// COMMUNICATION TYPES
// ===============================================

const WORKSPACE = 'cml_londrina';
/**
 * Enumeração dos tipos de comunicação para pontos de iluminação pública
 * Define os diferentes modos de conectividade e controle remoto disponíveis
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { CommunicationType } from '~/constants/map';
 *
 * const commType = CommunicationType.WITH_RM;
 * const hasRemoteManagement = commType === CommunicationType.WITH_RM;
 * ```
 */
export enum CommunicationType {
  /** Ponto com módulo de telegestão - permite controle remoto completo */
  WITH_RM = 'WITH_RM',

  /** Ponto sem módulo de telegestão - controle local apenas */
  WITHOUT_RM = 'WITHOUT_RM',

  /** Ponto com gateway - conectividade através de gateway de comunicação */
  WITH_GW = 'WITH_GW',
}

/**
 * Labels de exibição para cada tipo de comunicação
 * Utilizados em interfaces de usuário e filtros
 *
 * @constant
 */
export const COMMUNICATION_TYPE_LABELS = {
  [CommunicationType.WITH_RM]: 'Com Telegestão',
  [CommunicationType.WITHOUT_RM]: 'Sem Telegestão',
  [CommunicationType.WITH_GW]: 'Com Gateway',
} as const;

// ===============================================
// UI COMPONENTS CONFIGURATION
// ===============================================

/**
 * Opções formatadas para componentes de seleção de tipos de comunicação
 * Utilizado em filtros do mapa e formulários de configuração
 *
 * @constant
 *
 * @example
 * ```typescript
 * <Select options={COMMUNICATION_TYPE_OPTIONS} />
 * ```
 */
export const COMMUNICATION_TYPE_BASE_OPTIONS = [
  {
    label: COMMUNICATION_TYPE_LABELS[CommunicationType.WITH_RM],
    value: CommunicationType.WITH_RM,
  },
  {
    label: COMMUNICATION_TYPE_LABELS[CommunicationType.WITHOUT_RM],
    value: CommunicationType.WITHOUT_RM,
  },
  {
    label: COMMUNICATION_TYPE_LABELS[CommunicationType.WITH_GW],
    value: CommunicationType.WITH_GW,
  },
];

// Feature Types

export enum FeatureType {
  LIGHTING_POINT = 'vw_public_lighting_points',
  ALERT = 'vw_alert_points',
  OCCURRENCE = 'vw_occurrence_points',
  ANOMALY = 'vw_anomaly_points',
}

function isFeatureType(value: FeatureType): value is FeatureType {
  return Object.values(FeatureType).includes(value);
}

export const getLayerTypeName = (layer: FeatureType): string => {
  if (!isFeatureType(layer)) {
    throw new Error(
      `Layer inválida: ${layer}. Deve ser uma das: ${Object.values(FeatureType).join(', ')}`,
    );
  }

  return `${WORKSPACE}:${layer}`;
};
