// contexts/ComponentPageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showAction, listTypes } from '~/app/actions/components';
import { Component, ComponentType } from '~/interfaces/components';

interface ComponentPageContextType {
  component: Component | null;
  types: ComponentType[] | null;
  loading: boolean;
  error: string | null;
  refreshComponent: () => void;
  setComponent: (component: Component) => void;
}

const ComponentPageContext = createContext<ComponentPageContextType | undefined>(undefined);

interface ComponentPageProviderProps {
  componentId: number;
  children: ReactNode;
}

export const ComponentPageProvider: React.FC<ComponentPageProviderProps> = ({
  componentId,
  children,
}) => {
  const [component, setComponentState] = useState<Component | null>(null);
  const [types, setTypes] = useState<ComponentType[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [componentTypesResult, componentResult] = await Promise.all([
        listTypes(),
        showAction(componentId),
      ]);

      if (!componentTypesResult.success || !componentResult.success) {
        throw new Error(componentTypesResult.error || componentResult.error || 'Erro desconhecido');
      }

      setTypes(componentTypesResult.data!.data!);
      setComponentState(componentResult.data!.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [componentId]);

  useEffect(() => {
    fetchData();
  }, [componentId, fetchData]);

  const refreshComponent = () => {
    fetchData();
  };

  const setComponent = (updatedComponent: Component) => {
    setComponentState(updatedComponent);
  };

  return (
    <ComponentPageContext.Provider
      value={{ component, types, loading, error, refreshComponent, setComponent }}
    >
      {children}
    </ComponentPageContext.Provider>
  );
};

export const useComponentPage = (): ComponentPageContextType => {
  const context = useContext(ComponentPageContext);
  if (!context) {
    throw new Error('useComponent deve ser usado dentro de um ComponentProvider');
  }
  return context;
};
