'use client';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { deletePendingParameters, listPendingParameters } from '~/app/actions/pending-parameters';
import { Authorize } from '~/components/Authorize';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import { CardFilters } from '~/components/layout/card-filters';
import { Pagination } from '~/components/Pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { Button, Card, Checkbox, Input, Label } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PendingParametersFiltersProps,
  PendingParametersProps,
} from '~/interfaces/pending-parameters';
import { originOptions, statusOptions } from './helpers';

export default function ParameterPendingsPage() {
  const [parameters, setParameters] = useState<PendingParametersProps[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<PendingParametersFiltersProps>({
    origin: '',
    status: '',
    start_date: '',
    end_date: '',
    module: '',
    page: 1,
    per_page: config.pagination.perPage,
  });

  const isSelectionEmpty = selected.length === 0;

  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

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

  const toggleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelected(parameters.map((item) => item.id));
      } else {
        setSelected([]);
      }
    },
    [parameters],
  );

  const toggleSelectOne = useCallback(
    (item: PendingParametersProps) => {
      if (selected.includes(item.id)) {
        setSelected(selected.filter((selectedId) => selectedId !== item.id));
      } else {
        setSelected([...selected, item.id]);
      }
    },
    [selected],
  );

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
            <BadgeCase
              value={item.status}
              cases={{
                1: { label: 'Pendente de envio', variant: 'secondary' },
                2: { label: 'Em processo de comunicação com o módulo', variant: 'secondary' },
                3: { label: 'Aguardando módulo solicitar dados', variant: 'secondary' },
                4: { label: 'Erro com aplicação', variant: 'secondary' },
                5: { label: 'Módulo indisponível', variant: 'secondary' },
              }}
            />
          </div>
        ),
      },
    ],
    [parameters.length, selected, toggleSelectAll, toggleSelectOne],
  );

  const handleDelete = useCallback(() => {
    if (isSelectionEmpty) {
      showError('Aviso', ['Não foram selecionados itens para exclusão']);
      return;
    }

    showConfirmation(
      'Confirmar Exclusão',
      [
        `Você tem certeza que deseja excluir ${selected.length} ${
          selected.length === 1 ? 'item' : 'itens'
        }?`,
      ],
      async () => {
        try {
          const response = await deletePendingParameters(selected);
          if (!response.success) {
            throw new Error(response.error || 'Erro desconhecido');
          }

          showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);
          setSelected([]);
          setFilters((prev) => ({
            ...prev,
            page: 1,
          }));
        } catch (error) {
          console.error('Erro ao excluir item:', error);
          showError('Erro', ['Não foi possível excluir os itens']);
        }
      },
    );
  }, [isSelectionEmpty, selected, showConfirmation, showError, showSuccess]);

  useEffect(() => {
    if (!validateDateRange(filters.start_date ?? '', filters.end_date ?? '')) return;

    startTransition(async () => {
      try {
        const response = await listPendingParameters(filters);

        if (!response.success) {
          throw new Error(response.error || 'Erro desconhecido');
        }

        setParameters(response.data ?? []);
        setMeta(response.meta ?? null);
        setLinks(response.links ?? null);
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro ao carregar os dados.']);
        return;
      }
    });
  }, [filters, showError, validateDateRange]);

  return (
    <PageLayout
      routeKey={ROUTES.PENDING_PARAMETERS}
      title="Pendência de atualização dos parâmetros"
    >
      <Card className="component-card">
        <CardFilters breakpoint="md">
          <div className="flex-1 md:min-w-[180px]">
            <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="module">
              Pesquisar Endereço
            </Label>
            <Input
              id="module"
              placeholder="Buscar por endereço"
              value={filters?.module}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  module: e.target.value,
                  page: 1,
                }));
              }}
            />
          </div>

          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Origem"
              value={String(filters?.origin)}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  origin: val,
                  page: 1,
                }));
              }}
              options={originOptions}
              defaultValue="0"
              responsive
            />
          </div>

          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Status"
              value={String(filters?.status)}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  status: val,
                  page: 1,
                }));
              }}
              options={statusOptions}
              defaultValue="0"
              responsive
            />
          </div>
          <div className="flex-1 w-[150px]">
            <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
              Data Inicial
            </Label>
            <Input
              id="startDate"
              placeholder="Data Inicial"
              type="date"
              value={filters?.start_date}
              onChange={(e) => {
                const date = e.target.value;
                setFilters((prev) => ({
                  ...prev,
                  start_date: date,
                  page: 1,
                }));
              }}
              className="w-[150px]"
            />
          </div>

          <div className="flex-1 w-[150px]">
            <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
              Data Final
            </Label>
            <Input
              id="endDate"
              placeholder="Data Final"
              type="date"
              value={filters?.end_date}
              onChange={(e) => {
                const date = e.target.value;
                setFilters((prev) => ({
                  ...prev,
                  end_date: date,
                  page: 1,
                }));
              }}
              className="w-[150px]"
            />
          </div>
        </CardFilters>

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
        <div className="pt-5 mt-5">
          <Authorize permission={'delete_pending_parameters'}>
            <Button type="button" onClick={handleDelete} disabled={isSelectionEmpty || isPending}>
              Excluir pendência de atualização dos parâmetros
            </Button>
          </Authorize>
        </div>
      </Card>
    </PageLayout>
  );
}
