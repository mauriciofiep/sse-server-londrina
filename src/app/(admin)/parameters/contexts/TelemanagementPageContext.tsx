'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { Telemanagement } from '~/interfaces/telemanagement-params';

interface TelemanagementPageContextType {
  Telemanagement: Telemanagement | null;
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
  const [Telemanagement, setTelemanagementState] = useState<Telemanagement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // const [userResult, profileResult] = await Promise.all([
      //   getUserAction(id),
      //   listProfilesAction(),
      // ]);
      // if (!profileResult.success || !userResult.success) {
      //   throw new Error(profileResult.error || userResult.error || 'Erro desconhecido');
      // }
      // setProfile(profileResult.data!);
      // setUserState(userResult.data!);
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
      value={{ Telemanagement, loading, error, refresh, setTelemanagement }}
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
