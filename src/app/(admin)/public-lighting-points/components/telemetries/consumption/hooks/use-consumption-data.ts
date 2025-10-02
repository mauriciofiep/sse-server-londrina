import { useCallback, useEffect, useState } from 'react';
import { getPointTelemetryConsumptionData } from '~/app/actions/public-lighting-points';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { ConsumptionData, ConsumptionFormFilters } from '../interfaces';

// Valores iniciais dos filtros
const INITIAL_FILTERS: ConsumptionFormFilters = {
  initial_month: '',
  initial_year: '',
  final_month: '',
  final_year: '',
  module_status: undefined,
};

export const useConsumptionData = (pointId: number | null, isOpen: boolean) => {
  const { showError } = useMessageDialog();

  const [formFilters, setFormFilters] = useState<ConsumptionFormFilters>(INITIAL_FILTERS);
  const [data, setData] = useState<ConsumptionData>({});
  const [loading, setLoading] = useState(false);
  const [loadedPointId, setLoadedPointId] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    if (!pointId) return;

    setLoading(true);
    try {
      const response = await getPointTelemetryConsumptionData(pointId, formFilters);

      if (!response.success) {
        const messages = response.error || 'Erro desconhecido ao carregar dados de consumo.';
        showError('Error', [messages]);
        return;
      }

      if (response.data) {
        setData(response.data);
        setLoadedPointId(pointId);
      }
    } catch (error) {
      console.error('Erro ao buscar dados de consumo:', error);
      showError('Error', ['Erro inesperado ao carregar dados de consumo.']);
    } finally {
      setLoading(false);
    }
  }, [pointId, formFilters, showError]);

  useEffect(() => {
    if (!isOpen) {
      setData({});
      setLoadedPointId(null);
      setFormFilters(INITIAL_FILTERS);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && pointId && loadedPointId !== pointId) {
      fetchData();
    }
  }, [isOpen, pointId, loadedPointId, fetchData]);

  const handleFilter = useCallback(() => {
    fetchData();
  }, [fetchData]);

  const resetFilters = useCallback(() => {
    setFormFilters(INITIAL_FILTERS);
  }, []);

  return {
    data,
    loading,
    formFilters,

    setFormFilters,
    handleFilter,
    resetFilters,
    refetch: fetchData,
  };
};
