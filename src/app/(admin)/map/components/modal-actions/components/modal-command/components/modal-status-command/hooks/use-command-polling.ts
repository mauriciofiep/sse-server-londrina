import { useEffect, useState } from 'react';
import { showCommandStatus } from '~/app/actions/command';
import {
  ACTIVE_COMMAND_STATUSES,
  POLLING_INTERVAL,
  getCommandTimeoutInMilliseconds,
} from '~/constants/command';
import { CommandStatus } from '~/interfaces/commands';

interface UseCommandPollingReturn {
  status: CommandStatus[];
  isPolling: boolean;
}

export const useCommandPolling = (
  show: boolean,
  initialStatus: CommandStatus[],
): UseCommandPollingReturn => {
  const [status, setStatus] = useState<CommandStatus[]>(initialStatus);
  const [isPolling, setIsPolling] = useState(false);

  // Sync with initial status when modal opens
  useEffect(() => {
    if (show && initialStatus.length > 0) {
      setStatus(initialStatus);
    }
  }, [show, initialStatus]);

  // Polling effect
  useEffect(() => {
    if (!show) return;

    // Only start polling if there are active commands (PENDING or PROCESSING)
    const hasActiveCommands = status.some((command) =>
      ACTIVE_COMMAND_STATUSES.includes(command.status),
    );

    if (!hasActiveCommands) {
      setIsPolling(false);
      return;
    }

    let interval: NodeJS.Timeout;
    let timeout: NodeJS.Timeout;

    const startPolling = () => {
      setIsPolling(true);

      // Poll every second
      interval = setInterval(async () => {
        try {
          const response = await showCommandStatus();
          if (response.success) {
            const newStatus = response?.data?.commands ?? [];
            setStatus(newStatus);

            // Stop polling if no more active commands
            const stillHasActiveCommands = newStatus.some((command) =>
              ACTIVE_COMMAND_STATUSES.includes(command.status),
            );

            if (!stillHasActiveCommands) {
              clearInterval(interval);
              clearTimeout(timeout);
              setIsPolling(false);
            }
          }
        } catch (error) {
          console.error('Erro no polling:', error);
        }
      }, POLLING_INTERVAL);

      // Stop polling after timeout (uses platform configuration)
      timeout = setTimeout(() => {
        clearInterval(interval);
        setIsPolling(false);
      }, getCommandTimeoutInMilliseconds());
    };

    startPolling();

    // Cleanup
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
      setIsPolling(false);
    };
  }, [show, status]);

  return { status, isPolling };
};
