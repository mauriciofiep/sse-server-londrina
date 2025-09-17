import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { createOptionsFromEnumLabels } from '~/misc/create-options-from-enum-labels';

// Origin types for pending parameters
export enum PendingParameterOrigin {
  ALL = 0,
  TELEMANAGEMENT_PARAMETER = 1,
  DEFAULT_OPERATIONAL_MODE = 2,
  TEMPORARY_OPERATIONAL_MODE = 3,
  FIRMWARE = 4,
}

export const PENDING_PARAMETER_ORIGIN_LABELS: Record<PendingParameterOrigin, string> = {
  [PendingParameterOrigin.ALL]: 'Todos',
  [PendingParameterOrigin.TELEMANAGEMENT_PARAMETER]: 'Parâmetro de Telegestão',
  [PendingParameterOrigin.DEFAULT_OPERATIONAL_MODE]: 'Modo Operacional Padrão',
  [PendingParameterOrigin.TEMPORARY_OPERATIONAL_MODE]: 'Modo Operacional Temporário',
  [PendingParameterOrigin.FIRMWARE]: 'Firmware',
} as const;

export const PENDING_PARAMETER_ORIGIN_OPTIONS: DefaultSelectOptions[] = createOptionsFromEnumLabels(
  PENDING_PARAMETER_ORIGIN_LABELS,
);

// Status types for pending parameters
export enum PendingParameterStatus {
  ALL = 0,
  PENDING_SEND = 1,
  COMMUNICATING = 2,
  WAITING_MODULE_REQUEST = 3,
  APPLICATION_ERROR = 4,
  MODULE_UNAVAILABLE = 5,
}

export const PENDING_PARAMETER_STATUS_LABELS: Record<PendingParameterStatus, string> = {
  [PendingParameterStatus.ALL]: 'Todos',
  [PendingParameterStatus.PENDING_SEND]: 'Pendente de envio',
  [PendingParameterStatus.COMMUNICATING]: 'Em processo de comunicação com o módulo',
  [PendingParameterStatus.WAITING_MODULE_REQUEST]: 'Aguardando módulo solicitar dados',
  [PendingParameterStatus.APPLICATION_ERROR]: 'Erro com aplicação', // pode reenviar o pedido
  [PendingParameterStatus.MODULE_UNAVAILABLE]: 'Módulo indisponível', // pode reenviar o pedido
} as const;

export const PENDING_PARAMETER_STATUS_OPTIONS: DefaultSelectOptions[] = createOptionsFromEnumLabels(
  PENDING_PARAMETER_STATUS_LABELS,
);

export const PENDING_PARAMETER_BADGE_CASES = {
  [PendingParameterStatus.PENDING_SEND]: {
    label: PENDING_PARAMETER_STATUS_LABELS[PendingParameterStatus.PENDING_SEND],
    variant: 'info',
  },
  [PendingParameterStatus.COMMUNICATING]: {
    label: PENDING_PARAMETER_STATUS_LABELS[PendingParameterStatus.COMMUNICATING],
    variant: 'primary',
  },
  [PendingParameterStatus.WAITING_MODULE_REQUEST]: {
    label: PENDING_PARAMETER_STATUS_LABELS[PendingParameterStatus.WAITING_MODULE_REQUEST],
    variant: 'warning',
  },
  [PendingParameterStatus.APPLICATION_ERROR]: {
    label: PENDING_PARAMETER_STATUS_LABELS[PendingParameterStatus.APPLICATION_ERROR],
    variant: 'danger',
  },
  [PendingParameterStatus.MODULE_UNAVAILABLE]: {
    label: PENDING_PARAMETER_STATUS_LABELS[PendingParameterStatus.MODULE_UNAVAILABLE],
    variant: 'danger',
  },
} as const;
