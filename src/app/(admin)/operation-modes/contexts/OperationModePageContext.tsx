// contexts/OperationModePageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showAction as getOperationModeAction } from '~/app/actions/operation-modes-standard';
import { OperationMode } from '~/interfaces/operation-modes';

interface OperationModePageContextType {
  operationMode: OperationMode | null;
  loading: boolean;
  error: string | null;
  refreshOperationMode: () => void;
  setOperationMode: (operationMode: OperationMode) => void;
}

const OperationModePageContext = createContext<OperationModePageContextType | undefined>(undefined);

interface OperationModePageProviderProps {
  operationModeId: number;
  children: ReactNode;
}

export const OperationModePageProvider: React.FC<OperationModePageProviderProps> = ({
  operationModeId,
  children,
}) => {
  const [operationMode, setOperationModeState] = useState<OperationMode | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [operationModeResult] = await Promise.all([getOperationModeAction(operationModeId)]);

      if (!operationModeResult.success) {
        throw new Error(operationModeResult.error || 'Erro desconhecido');
      }

      setOperationModeState(operationModeResult.data!.data!);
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

  const setOperationMode = (updatedOperationMode: OperationMode) => {
    setOperationModeState(updatedOperationMode);
  };

  return (
    <OperationModePageContext.Provider
      value={{ operationMode, loading, error, refreshOperationMode, setOperationMode }}
    >
      {children}
    </OperationModePageContext.Provider>
  );
};

export const useOperationModePage = (): OperationModePageContextType => {
  const context = useContext(OperationModePageContext);
  if (!context) {
    throw new Error('useOperationMode deve ser usado dentro de um OperationModeProvider');
  }
  return context;
};
