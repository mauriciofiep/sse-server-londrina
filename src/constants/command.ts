import { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';

export enum CommandType {
  TURN_ON = 1,
  TURN_OFF = 3,
  TURN_ON_DIMMING = 5,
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
