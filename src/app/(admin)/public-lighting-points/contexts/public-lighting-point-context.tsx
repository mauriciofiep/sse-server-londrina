'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';

import { showLightingPointAction } from '~/app/actions/public-lighting-points';
import { LightingPoint } from '~/interfaces/public-lighting-point';

interface PublicLightingPointContextType {
  point: LightingPoint | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  setPoint: (pointData: LightingPoint) => void;
}

const PublicLightingPointContext = createContext<PublicLightingPointContextType | undefined>(
  undefined,
);

interface PublicLightingPointProviderProps {
  id: number;
  children: ReactNode;
}

export const PublicLightingPointProvider: React.FC<PublicLightingPointProviderProps> = ({
  id,
  children,
}) => {
  const [point, setPointState] = useState<LightingPoint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await showLightingPointAction(id);

      if (!response.success) {
        throw new Error(response.error || 'Erro desconhecido');
      }

      setPointState(response.data!);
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

  const setPoint = (pointData: LightingPoint) => {
    setPointState(pointData);
  };

  return (
    <PublicLightingPointContext.Provider
      value={{
        point,
        loading,
        error,
        refresh,
        setPoint,
      }}
    >
      {children}
    </PublicLightingPointContext.Provider>
  );
};

export const usePublicLightingPoint = (): PublicLightingPointContextType => {
  const context = useContext(PublicLightingPointContext);
  if (!context) {
    throw new Error(
      'usePublicLightingPoint deve ser usado dentro de um PublicLightingPointProvider',
    );
  }
  return context;
};
