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
import { OperationModeTemporary } from '~/interfaces/operation-mode-temporary';

interface OperationModeTemporaryContextType {
  operation_mode: OperationModeTemporary | null;
  loading: boolean;
  error: string | null;
  refreshOperationMode: () => void;
  setOperationMode: (operationMode: OperationModeTemporary) => void;
}

const OperationModeTemporaryContext = createContext<OperationModeTemporaryContextType | undefined>(
  undefined,
);

interface OperationModeTemporaryProviderProps {
  operation_mode_id: number;
  children: ReactNode;
}

export const OperationModeTemporaryProvider: React.FC<OperationModeTemporaryProviderProps> = ({
  operation_mode_id,
  children,
}) => {
  const [operation_mode, setOperationModeState] = useState<OperationModeTemporary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await showTemporaryAction(operation_mode_id);

      if (!response.success) {
        throw new Error(response.error || 'Erro desconhecido');
      }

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
  }, [operation_mode_id]);

  useEffect(() => {
    fetchData();
  }, [operation_mode_id, fetchData]);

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
