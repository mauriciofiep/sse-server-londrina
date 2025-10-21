'use client';

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { getAlertsAction } from '~/app/actions/alerts';
import { Status } from '~/constants/status';
import { useProfile } from '~/contexts/ProfileContext';
import { SSEStatus, useSSE } from '~/hooks/useSSE';
import { AlertProps } from '~/interfaces/alerts';
import { NotificationEventType } from '~/lib/event-bus';
import { logger } from '~/lib/logger';
import { hasPermission } from '~/misc/permissions';

interface NotificationContextType {
  notifications: AlertProps[];
  loading: boolean;
  error: string | null;
  refreshNotifications: () => void;
  sseStatus: SSEStatus;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const profile = useProfile();
  const [notifications, setNotifications] = useState<AlertProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Hook SSE para receber notificações em tempo real
  const { status: sseStatus, lastEvent, error: sseError } = useSSE('/api/notifications/stream');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAlertsAction({ status: Status.ACTIVE, per_page: 5 });
      setNotifications(result?.data ?? []);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!profile || !hasPermission(profile, 'view_alert')) {
      return;
    }

    if (!lastEvent) {
      return;
    }

    const isNewAlert = lastEvent.type === NotificationEventType.NEW_ALERT;
    const isUpdateAlert = lastEvent.type === NotificationEventType.UPDATE_ALERT;

    if (isNewAlert || isUpdateAlert) {
      logger.debug('[NotificationContext] Evento de alerta recebido via SSE', {
        type: lastEvent.type,
        timestamp: lastEvent.timestamp,
      });
      logger.debug('[NotificationContext] Disparando refresh para buscar dados atualizados...');

      fetchNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastEvent, profile]);

  useEffect(() => {
    if (sseError) {
      setError(sseError);
    }
  }, [sseError]);

  const refreshNotifications = () => {
    fetchNotifications();
  };

  return (
    <NotificationContext.Provider
      value={{ notifications, loading, error, refreshNotifications, sseStatus }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications deve ser usado dentro de um NotificationProvider');
  }
  return context;
};
