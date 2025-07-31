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
import { AlertProps } from '~/interfaces/alerts';

interface NotificationContextType {
  notifications: AlertProps[];
  loading: boolean;
  error: string | null;
  refreshNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<AlertProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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
    const intervalTime = Number(process.env.NEXT_PUBLIC_NOTIFICATIONS_INTERVAL_MS) || 30000;

    const interval = setInterval(() => {
      fetchNotifications();
    }, intervalTime); // atualiza a cada 3seg

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const refreshNotifications = () => {
    fetchNotifications();
  };

  return (
    <NotificationContext.Provider value={{ notifications, loading, error, refreshNotifications }}>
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
