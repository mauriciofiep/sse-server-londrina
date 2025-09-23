import { useCallback, useEffect, useState, useTransition } from 'react';
import { listPendingParameters } from '~/app/actions/pending-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PendingParametersFiltersProps,
  PendingParametersProps,
} from '~/interfaces/pending-parameters';

export function usePendingParametersData(
  filters: PendingParametersFiltersProps,
  validateDateRange: (start: string, end: string) => boolean,
) {
  const [parameters, setParameters] = useState<PendingParametersProps[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [isPending, startTransition] = useTransition();

  const { showError } = useMessageDialog();

  const loadData = useCallback(
    async (currentFilters: PendingParametersFiltersProps) => {
      try {
        const response = await listPendingParameters(currentFilters);

        if (!response.success) {
          throw new Error(response.error || 'Erro desconhecido');
        }

        setParameters(response.data ?? []);
        setMeta(response.meta ?? null);
        setLinks(response.links ?? null);
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro ao carregar os dados.']);
      }
    },
    [showError],
  );

  useEffect(() => {
    if (!validateDateRange(filters.start_date ?? '', filters.end_date ?? '')) {
      return;
    }

    startTransition(() => {
      loadData(filters);
    });
  }, [filters, loadData, validateDateRange]);

  const refetch = () => {
    if (validateDateRange(filters.start_date ?? '', filters.end_date ?? '')) {
      startTransition(() => {
        loadData(filters);
      });
    }
  };

  return {
    parameters,
    meta,
    links,
    isPending,
    refetch,
  };
}
