'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showAlertAction } from '~/app/actions/alerts';
import { AlertProps } from '~/interfaces/alerts';

interface AlertPageContextType {
  alert: AlertProps | null;
  loading: boolean;
  error: string | null;
  refreshAlert: () => void;
  setData: (alert: AlertProps) => void;
}

const AlertPageContext = createContext<AlertPageContextType | undefined>(undefined);

interface AlertPageProviderProps {
  id: number;
  children: ReactNode;
}

export const AlertPageProvider: React.FC<AlertPageProviderProps> = ({ id, children }) => {
  const [alert, setAlert] = useState<AlertProps | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await showAlertAction(id);

      if (!result.success) {
        throw new Error(result.error || 'Erro desconhecido');
      }

      setAlert(result.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [id, fetchData]);

  const refreshAlert = () => {
    fetchData();
  };

  const setData = (updatedAlert: AlertProps) => {
    setAlert(updatedAlert);
  };

  return (
    <AlertPageContext.Provider value={{ alert, loading, error, refreshAlert, setData }}>
      {children}
    </AlertPageContext.Provider>
  );
};

export const useAlertPage = (): AlertPageContextType => {
  const context = useContext(AlertPageContext);
  if (!context) {
    throw new Error('useAlert deve ser usado dentro de um AlertProvider');
  }
  return context;
};
