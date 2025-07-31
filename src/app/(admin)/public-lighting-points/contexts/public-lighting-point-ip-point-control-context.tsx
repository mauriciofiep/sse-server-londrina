'use client';

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { listLightingPointAction } from '~/app/actions/public-lighting-points';
import { PointType } from '~/constants/point';

import { LightingPoint } from '~/interfaces/public-lighting-point';

interface IpPointControlContextType {
  ornamentalPoints: LightingPoint[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  handleSubmit: (data: unknown) => Promise<void>;
  handleDelete: (data: unknown) => Promise<void>;
}

const IpPointControlContext = createContext<IpPointControlContextType | undefined>(undefined);

interface IpPointControlProviderProps {
  point_id: number;
  children: ReactNode;
}

export const IpPointControlProvider: React.FC<IpPointControlProviderProps> = ({
  point_id,
  children,
}) => {
  const [ornamentalPoints, setOrnamentalPoints] = useState<LightingPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrnamentalPoints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await listLightingPointAction({
        point_type: PointType.ORNAMENTAL,
        per_page: 1000,
      });

      if (!response.success) {
        throw new Error(response.error || 'Erro desconhecido');
      }

      setOrnamentalPoints([]);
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

  const handleSubmit = async (data: unknown) => {
    console.log('Form data submitted:', data);
  };

  const handleDelete = async (data: unknown) => {
    if (!point_id) return;

    console.log('Deleting component with data:', data);
  };

  const refresh = useCallback(() => {
    console.log('Refreshing data...');
  }, []);

  useEffect(() => {
    fetchOrnamentalPoints();
  }, [point_id, fetchOrnamentalPoints]);

  return (
    <IpPointControlContext.Provider
      value={{
        ornamentalPoints,
        loading,
        error,
        refresh,
        handleSubmit,
        handleDelete,
      }}
    >
      {children}
    </IpPointControlContext.Provider>
  );
};

export const useIpPointControl = (): IpPointControlContextType => {
  const context = useContext(IpPointControlContext);
  if (!context) {
    throw new Error('useIpPointControl deve ser usado dentro de um IpPointControlProvider');
  }
  return context;
};
