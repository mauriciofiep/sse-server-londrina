// app/(admin)/luminaries/contexts/LuminairePageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { showAction as getLuminaireAction } from '~/app/actions/luminaires';
import { Luminaire } from '~/interfaces/luminaires';

interface LuminairePageContextType {
  luminaire: Luminaire | null;
  loading: boolean;
  error: string | null;
  refreshLuminaire: () => void;
  setLuminaire: (luminaire: Luminaire) => void;
}

const LuminairePageContext = createContext<LuminairePageContextType | undefined>(undefined);

interface LuminairePageProviderProps {
  luminaireId: number;
  children: ReactNode;
}

export const LuminairePageProvider: React.FC<LuminairePageProviderProps> = ({
  luminaireId,
  children,
}) => {
  const [luminaire, setLuminaireState] = useState<Luminaire | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [luminaireResult] = await Promise.all([getLuminaireAction(luminaireId)]);

      if (!luminaireResult.success) {
        throw new Error(luminaireResult.error || 'Erro desconhecido');
      }

      setLuminaireState(luminaireResult.data!.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [luminaireId]);

  useEffect(() => {
    fetchData();
  }, [luminaireId, fetchData]);

  const refreshLuminaire = () => {
    fetchData();
  };

  const setLuminaire = (updatedLuminaire: Luminaire) => {
    setLuminaireState(updatedLuminaire);
  };

  return (
    <LuminairePageContext.Provider
      value={{ luminaire, loading, error, refreshLuminaire, setLuminaire }}
    >
      {children}
    </LuminairePageContext.Provider>
  );
};

export const useLuminairePage = (): LuminairePageContextType => {
  const context = useContext(LuminairePageContext);
  if (!context) {
    throw new Error('useLuminaire deve ser usado dentro de um LuminaireProvider');
  }
  return context;
};
