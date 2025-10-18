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
import { SSEStatus, useSSE } from '~/hooks/useSSE';
import { AlertProps } from '~/interfaces/alerts';
import { NotificationEventType } from '~/lib/event-bus';
import { logger } from '~/lib/logger';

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

  // 1. Buscar notificações iniciais apenas uma vez (quando usuário entra no sistema)
  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Dependências vazias = executa apenas no mount

  // 2. Quando receber evento SSE do Laravel: fazer refresh da lista
  useEffect(() => {
    if (lastEvent && lastEvent.type === NotificationEventType.NEW_ALERT) {
      logger.debug('[NotificationContext] Novo alerta recebido via SSE');
      logger.debug('[NotificationContext] Disparando refresh para buscar dados atualizados...');

      // Fazer refresh da lista de notificações
      fetchNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastEvent]); // Apenas lastEvent como dependência

  // Atualizar erro se houver problema no SSE
  useEffect(() => {
    if (sseError) {
      setError(sseError);
    }
  }, [sseError]);

  // 3. Refresh manual: quando usuário clica no sino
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
