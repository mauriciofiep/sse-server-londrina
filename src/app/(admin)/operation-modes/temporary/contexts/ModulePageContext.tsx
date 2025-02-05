// contexts/ModulePageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showAction as getModuleAction } from '~/app/actions/modules';
import { Module } from '~/interfaces/modules';

interface ModulePageContextType {
  module: Module | null;
  loading: boolean;
  error: string | null;
  refreshModule: () => void;
  setModule: (module: Module) => void;
}

const ModulePageContext = createContext<ModulePageContextType | undefined>(undefined);

interface ModulePageProviderProps {
  moduleId: number;
  children: ReactNode;
}

export const ModulePageProvider: React.FC<ModulePageProviderProps> = ({ moduleId, children }) => {
  const [module, setModuleState] = useState<Module | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [moduleResult] = await Promise.all([getModuleAction(moduleId)]);

      if (!moduleResult.success) {
        throw new Error(moduleResult.error || 'Erro desconhecido');
      }

      setModuleState(moduleResult.data!.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    fetchData();
  }, [moduleId, fetchData]);

  const refreshModule = () => {
    fetchData();
  };

  const setModule = (updatedModule: Module) => {
    setModuleState(updatedModule);
  };

  return (
    <ModulePageContext.Provider value={{ module, loading, error, refreshModule, setModule }}>
      {children}
    </ModulePageContext.Provider>
  );
};

export const useModulePage = (): ModulePageContextType => {
  const context = useContext(ModulePageContext);
  if (!context) {
    throw new Error('useModule deve ser usado dentro de um ModuleProvider');
  }
  return context;
};
