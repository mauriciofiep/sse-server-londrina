'use client';
import { useCallback, useMemo, useState } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { Authorize } from '~/components/Authorize';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { Button, Card, Checkbox } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { PENDING_PARAMETER_BADGE_CASES } from '~/constants/pending-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import {
  PendingParametersFiltersProps,
  PendingParametersProps,
} from '~/interfaces/pending-parameters';
import PendingFilters from './components/pending-filters';
import { usePendingParametersActions } from './hooks/use-pending-parameters-actions';
import { usePendingParametersData } from './hooks/use-pending-parameters-data';
import { usePendingParametersSelection } from './hooks/use-pending-parameters-selection';

export default function ParameterPendingsPage() {
  const [filters, setFilters] = useState<PendingParametersFiltersProps>({
    origin: '',
    status: '',
    start_date: '',
    end_date: '',
    module: '',
    page: 1,
    per_page: config.pagination.perPage,
  });

  const { showError } = useMessageDialog();

  const validateDateRange = useCallback(
    (startDate: string, endDate: string) => {
      if (!startDate || !endDate) return true;

      const start = new Date(startDate);
      const end = new Date(endDate);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        showError('Erro', ['Formato de data inválido']);
        return false;
      }

      if (start > end) {
        showError('Erro', ['Data inicial não pode ser maior que a data final']);
        return false;
      }

      return true;
    },
    [showError],
  );

  const { parameters, meta, links, isPending } = usePendingParametersData(
    filters,
    validateDateRange,
  );

  const { selected, isSelectionEmpty, toggleSelectAll, toggleSelectOne, clearSelection } =
    usePendingParametersSelection(parameters);

  const { handleDelete, handleResend, resendState, deleteState } = usePendingParametersActions({
    selected,
    parameters,
    isSelectionEmpty,
    onSuccess: () => {
      clearSelection();
      setFilters((prev) => ({ ...prev, page: 1 }));
    },
  });

  const columns: Column<PendingParametersProps>[] = useMemo(
    () => [
      {
        key: 'select',
        header: (
          <Checkbox
            checked={selected.length === parameters.length && parameters.length > 0}
            onCheckedChange={(checked) => toggleSelectAll(checked === true)}
            title="Selecionar todos"
          />
        ),
        width: 'w-[40px]',
        render: (item) => (
          <div className="flex gap-1 items-center">
            <Checkbox
              checked={selected.includes(item.id)}
              onCheckedChange={() => toggleSelectOne(item)}
              title="Selecionar"
            />
          </div>
        ),
      },
      {
        key: 'created_at',
        header: 'Data e Hora do início do processo',
        width: 'w-[270px]',
        render: (item) => <span>{item.created_at}</span>,
      },
      {
        key: 'origin_label',
        header: 'Origem',
        render: (item) => <div className="min-w-[200px]">{item.origin_label}</div>,
      },
      {
        key: 'mac',
        header: 'Módulo de Telegestão',
        className: 'text-center',
        width: 'w-[180px]',
        render: (item) => <div className="flex items-center justify-center">{item.mac}</div>,
      },
      {
        key: 'tag',
        header: 'Ponto IP vinculado',
        className: 'text-center',
        width: 'w-[180px]',
        render: (item) => <div className="flex items-center justify-center">{item.tag}</div>,
      },
      {
        key: 'status',
        header: 'Status',
        width: 'w-[240px]',
        render: (item) => (
          <div className="flex items-center">
            <BadgeCase value={item.status} cases={PENDING_PARAMETER_BADGE_CASES} />
          </div>
        ),
      },
    ],
    [parameters.length, selected, toggleSelectAll, toggleSelectOne],
  );

  return (
    <PageLayout
      routeKey={ROUTES.PENDING_PARAMETERS}
      title="Pendência de atualização dos parâmetros"
    >
      <Card className="component-card">
        <PendingFilters filters={filters} setFilters={setFilters} />

        <DataTable<PendingParametersProps>
          columns={columns}
          data={parameters}
          loading={isPending}
          noDataMessage="Nenhum registro encontrado."
        />

        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
              perPage={filters.per_page!}
              onPageChange={(p) =>
                setFilters((prev) => ({
                  ...prev,
                  page: p,
                }))
              }
              onPerPageChange={(pp) => {
                setFilters((prev) => ({
                  ...prev,
                  per_page: pp,
                  page: 1,
                }));
              }}
            />
          </div>
        )}
        <div className="flex pt-5 mt-5 gap-2">
          <Authorize permission={'delete_pending_parameters'}>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={deleteState.isDeleteDisabled || isPending}
              variant={'destructive'}
            >
              Excluir pendência de atualização dos parâmetros
              {deleteState.deletableCount > 0 && ` (${deleteState.deletableCount})`}
            </Button>
          </Authorize>

          <Authorize permission={'send_pending_parameters'}>
            <Button
              type="button"
              onClick={handleResend}
              disabled={resendState.isResendDisabled || isPending}
            >
              Reenviar atualização dos parâmetros
              {resendState.resendableCount > 0 && ` (${resendState.resendableCount})`}
            </Button>
          </Authorize>
        </div>
      </Card>
    </PageLayout>
  );
}
