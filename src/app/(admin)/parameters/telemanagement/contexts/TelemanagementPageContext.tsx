'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showTelemanagementAction } from '~/app/actions/telemanagement-parameters';
import { Telemanagement } from '~/interfaces/telemanagement-params';

interface TelemanagementPageContextType {
  telemanagement: Telemanagement | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  setTelemanagement: (data: Telemanagement) => void;
}

const TelemanagementPageContext = createContext<TelemanagementPageContextType | undefined>(
  undefined,
);

interface TelemanagementPageProviderProps {
  id: number;
  children: ReactNode;
}

export const TelemanagementPageProvider: React.FC<TelemanagementPageProviderProps> = ({
  id,
  children,
}) => {
  const [telemanagement, setTelemanagementState] = useState<Telemanagement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await showTelemanagementAction(id);
      setTelemanagementState(data!);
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

  const refresh = () => {
    fetchData();
  };

  const setTelemanagement = (data: Telemanagement) => {
    setTelemanagementState(data);
  };

  return (
    <TelemanagementPageContext.Provider
      value={{ telemanagement, loading, error, refresh, setTelemanagement }}
    >
      {children}
    </TelemanagementPageContext.Provider>
  );
};

export const useTelemanagementPage = (): TelemanagementPageContextType => {
  const context = useContext(TelemanagementPageContext);
  if (!context) {
    throw new Error('useTelemanagement deve ser usado dentro de um TelemanagementProvider');
  }
  return context;
};
