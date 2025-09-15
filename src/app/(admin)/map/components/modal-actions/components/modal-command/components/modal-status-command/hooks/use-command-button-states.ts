import { useMemo } from 'react';
import {
  ACTIVE_COMMAND_STATUSES,
  CANCELABLE_COMMAND_TYPES,
  CommandStatus as CommandStatusEnum,
  COMPLETED_COMMAND_STATUSES,
  ERROR_COMMAND_STATUSES,
} from '~/constants/command';

import { CommandStatus } from '~/interfaces/commands';

interface CommandButtonStates {
  shouldShowCancelButton: boolean;
  shouldShowClearButton: boolean;
  shouldShowDownloadButton: boolean;
}

export const useCommandButtonStates = (status: CommandStatus[]): CommandButtonStates => {
  return useMemo(() => {
    const shouldShowCancelButton =
      status.some((command) => CANCELABLE_COMMAND_TYPES.includes(command.action)) &&
      status.some((command) => command.status === CommandStatusEnum.PROCESSING);

    const shouldShowClearButton = status.every((command) =>
      COMPLETED_COMMAND_STATUSES.includes(command.status),
    );

    const shouldShowDownloadButton =
      status.some((command) => ERROR_COMMAND_STATUSES.includes(command.status)) &&
      !status.some((command) => ACTIVE_COMMAND_STATUSES.includes(command.status));

    return {
      shouldShowCancelButton,
      shouldShowClearButton,
      shouldShowDownloadButton,
    };
  }, [status]);
};
