'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showGatewayAction } from '~/app/actions/gateways';
import { Gateway } from '~/interfaces/gateways';

interface GatewayPageContextType {
  gateway: Gateway | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  setGateway: (data: Gateway) => void;
}

const GatewayPageContext = createContext<GatewayPageContextType | undefined>(undefined);

interface GatewayPageProviderProps {
  id: number;
  children: ReactNode;
}

export const GatewayPageProvider: React.FC<GatewayPageProviderProps> = ({ id, children }) => {
  const [gateway, setGatewayState] = useState<Gateway | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await showGatewayAction(id);

      if (!result.success) {
        throw new Error(result.error || 'Erro desconhecido');
      }

      setGatewayState(result.data!);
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

  const setGateway = (data: Gateway) => {
    setGatewayState(data);
  };

  return (
    <GatewayPageContext.Provider value={{ gateway, loading, error, refresh, setGateway }}>
      {children}
    </GatewayPageContext.Provider>
  );
};

export const useGatewayPage = (): GatewayPageContextType => {
  const context = useContext(GatewayPageContext);
  if (!context) {
    throw new Error('useGateway deve ser usado dentro de um GatewayProvider');
  }
  return context;
};
