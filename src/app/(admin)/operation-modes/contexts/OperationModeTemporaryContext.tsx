'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';

import { showTemporaryAction } from '~/app/actions/operation-modes-temporary';
import { OperationModeTemporary, PublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { groupLightingPoints } from '../temporary/helpers/group-lighting-points-helper';

interface OperationModeTemporaryContextType {
  operation_mode: OperationModeTemporary | null;
  lightingPoints: PublicLightingPoint[];
  loading: boolean;
  error: string | null;
  refreshOperationMode: () => void;
  setOperationMode: (operationMode: OperationModeTemporary) => void;
}

const OperationModeTemporaryContext = createContext<OperationModeTemporaryContextType | undefined>(
  undefined,
);

interface OperationModeTemporaryProviderProps {
  operationModeId: number;
  children: ReactNode;
}

export const OperationModeTemporaryProvider: React.FC<OperationModeTemporaryProviderProps> = ({
  operationModeId,
  children,
}) => {
  const [operation_mode, setOperationModeState] = useState<OperationModeTemporary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lightingPoints, setLightingPoints] = useState<PublicLightingPoint[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await showTemporaryAction(operationModeId);

      if (!response.success) {
        throw new Error(response.error || 'Erro desconhecido');
      }

      // reorganiza em um novo objeto
      const transformedData = groupLightingPoints(
        response.data?.remote_management_modules_public_lighting_points || [],
      );
      setLightingPoints(transformedData);
      setOperationModeState(response.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [operationModeId]);

  useEffect(() => {
    fetchData();
  }, [operationModeId, fetchData]);

  const refreshOperationMode = () => {
    fetchData();
  };

  const setOperationMode = (updatedOperationMode: OperationModeTemporary) => {
    setOperationModeState(updatedOperationMode);
  };

  return (
    <OperationModeTemporaryContext.Provider
      value={{
        operation_mode,
        lightingPoints,
        loading,
        error,
        refreshOperationMode,
        setOperationMode,
      }}
    >
      {children}
    </OperationModeTemporaryContext.Provider>
  );
};

export const useOperationModeTemporary = (): OperationModeTemporaryContextType => {
  const context = useContext(OperationModeTemporaryContext);
  if (!context) {
    throw new Error('useOperationMode deve ser usado dentro de um OperationModeProvider');
  }
  return context;
};
