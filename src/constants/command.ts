import { PlatformParameters } from '~/interfaces/parameters';
import { createOptionsFromEnumLabels } from '~/misc/create-options-from-enum-labels';
import sessionStorageHelper from '~/misc/session-storage-helper';

export enum CommandType {
  TURN_ON = 1,
  CANCEL = 2,
  TURN_OFF = 3,
  CANCEL_TURN_OFF = 4,
  TURN_ON_DIMMING = 5,
  CANCEL_TURN_ON_DIMMING = 6,
  RESET_LIGHTNING = 7,
  REQUEST_LUIMAIRE_STATUS = 8,
}

export const MAX_COMMAND_DURATION_FALLBACK = 2; // minutos

export const getCommandTimeout = (): number => {
  const parameters = sessionStorageHelper.get<PlatformParameters>('parameters-platform');
  return parameters?.max_command_duration || MAX_COMMAND_DURATION_FALLBACK;
};

export const getCommandTimeoutInSeconds = (): number => {
  return getCommandTimeout() * 60;
};

export const getCommandTimeoutInMilliseconds = (): number => {
  return getCommandTimeout() * 60 * 1000;
};

// Reset command
export enum CommandResetType {
  RESTART = 1,
  FACTORY_RESET = 0,
}
export const COMMAND_RESET_TYPE_LABELS: Record<CommandResetType, string> = {
  [CommandResetType.RESTART]: 'Reiniciar',
  [CommandResetType.FACTORY_RESET]: 'Restaurar padrão de fábrica',
} as const;

export const RESET_TYPE_OPTIONS = createOptionsFromEnumLabels(COMMAND_RESET_TYPE_LABELS);

// Status do comando
export enum CommandStatus {
  PENDING = 1,
  PROCESSING = 2,
  ERROR = 3,
  CONNECTION_ERROR = 4,
  SUCCESS = 5,
  CANCELED = 6,
}

export const COMMAND_STATUS_TYPE_LABELS: Record<CommandStatus, string> = {
  [CommandStatus.PENDING]: 'Aguardando confirmação',
  [CommandStatus.PROCESSING]: 'Processando',
  [CommandStatus.ERROR]: 'Erro',
  [CommandStatus.CONNECTION_ERROR]: 'Erro de conexão',
  [CommandStatus.SUCCESS]: 'Cancelamento recebido',
  [CommandStatus.CANCELED]: 'Cancelado',
} as const;

// polling

// Polling configuration
export const POLLING_INTERVAL = 1000; // 1 second

// Command types that can be cancelled
export const CANCELABLE_COMMAND_TYPES = [
  CommandType.TURN_ON,
  CommandType.TURN_OFF,
  CommandType.TURN_ON_DIMMING,
] as const;

// Command statuses that indicate completion
export const COMPLETED_COMMAND_STATUSES = [
  CommandStatus.ERROR,
  CommandStatus.CONNECTION_ERROR,
  CommandStatus.SUCCESS,
  CommandStatus.CANCELED,
] as const;

// Command statuses that indicate active processing
export const ACTIVE_COMMAND_STATUSES = [CommandStatus.PENDING, CommandStatus.PROCESSING] as const;

// Command statuses that indicate errors for download
export const ERROR_COMMAND_STATUSES = [
  CommandStatus.ERROR,
  CommandStatus.CONNECTION_ERROR,
] as const;
