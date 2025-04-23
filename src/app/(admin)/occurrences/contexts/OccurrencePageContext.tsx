'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { showOccurrenceAction } from '~/app/actions/occurrences';
import { DefaultPageProviderProps } from '~/interfaces/default-page-provider-props';
import { OccurrencePageContextType, OccurrenceProps } from '~/interfaces/occurrences';

const OccurrencePageContext = createContext<OccurrencePageContextType | undefined>(undefined);

export const OccurrencePageProvider: React.FC<DefaultPageProviderProps> = ({
  id: occurrence_id,
  children,
}) => {
  const [occurrence, setOccurrence] = useState<OccurrenceProps | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await showOccurrenceAction(occurrence_id);

      if (!result.success) {
        throw new Error(result.error || 'Erro desconhecido');
      }

      setOccurrence(result.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [occurrence_id]);

  useEffect(() => {
    fetchData();
  }, [occurrence_id, fetchData]);

  const refresh = () => {
    fetchData();
  };

  const setData = (data: OccurrenceProps) => {
    setOccurrence(data);
  };

  return (
    <OccurrencePageContext.Provider value={{ occurrence, loading, error, refresh, setData }}>
      {children}
    </OccurrencePageContext.Provider>
  );
};

export const useOccurrencePage = (): OccurrencePageContextType => {
  const context = useContext(OccurrencePageContext);
  if (!context) {
    throw new Error('useOccurrence deve ser usado dentro de um OccurrenceProvider');
  }
  return context;
};
