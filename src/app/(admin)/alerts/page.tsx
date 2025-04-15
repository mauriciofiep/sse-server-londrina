'use client';

import PageLayout from '~/components/layout/PageLayout';

import { useEffect, useState, useTransition } from 'react';
import { Card, Input } from '@/components/ui';
import { Pagination } from '~/components/Pagination';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { Eye } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import { LinkAction } from '~/components/actions';
import { CardFilters } from '~/components/layout/card-filters';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { SelectFilter } from '~/components/SelectFilter';

import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { AlertProps, AlertFiltersProps } from '~/interfaces/alerts';
import { getAlertsAction } from '~/app/actions/alerts';
import { BadgeCase } from '~/components/badge';

export default function AlertPage() {
  const [alerts, setAlerts] = useState<AlertProps[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<AlertFiltersProps>({
    address: '',
    status: '',
    date_turn_on: '',
    date_turn_off: '',
    page: 1,
    per_page: 10,
  });

  const [isPending, startTransition] = useTransition();
  const { showError } = useMessageDialog();

  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getAlertsAction(filters);
        if (response.success) {
          setAlerts(response.data ?? []);
          setMeta(response.meta ?? null);
          setLinks(response.links ?? null);
        } else {
          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
          return;
        }
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar alertas.']);
        return;
      }
    });
  }, [filters, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<AlertProps>[] = [
    {
      key: 'description',
      header: 'Data e Hora',
      render: (item) => {
        console.log(item);
        return '03/10/2024 - 16:07:03';
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (item) => (
        <BadgeCase
          value={item.status as number}
          cases={{
            1: { label: 'Ativo', variant: 'primary' },
            0: { label: 'Inativo', variant: 'danger' },
          }}
        />
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[150px]',
      render: (item) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.ALERTS_SHOW(item?.id as number)}
              permission="view_alert"
              icon={<Eye className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <PageLayout routeKey={ROUTES.ALERTS} title="Listagem de Alertas">
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
          {/* Filtro descrição */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="searchName">
              Pesquisar endereço
            </label>
            <Input
              id="searchAddress"
              placeholder="Pesquisar Descrição"
              value={filters?.address}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  address: e.target.value,
                  page: 1,
                }));
              }}
            />
          </div>

          {/* Filtro de Status */}
          <SelectFilter
            value={filters?.status ?? ''}
            onChange={(val) => {
              setFilters((prev) => ({
                ...prev,
                status: val,
                page: 1,
              }));
            }}
          />
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Data Inicial */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
                Data Inicial
              </label>
              <Input
                id="startDate"
                placeholder="Data Inicial"
                type="date"
                value={filters?.date_turn_on}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_turn_on: e.target.value,
                    page: 1,
                  }));
                }}
                className="w-[150px]"
              />
            </div>

            {/* Data Final */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
                Data Final
              </label>
              <Input
                id="endDate"
                placeholder="Data Final"
                type="date"
                value={filters?.date_turn_off}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_turn_off: e.target.value,
                    page: 1,
                  }));
                }}
                className="w-[150px]"
              />
            </div>
          </div>
        </CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<AlertProps>
          columns={columns}
          data={alerts}
          loading={isPending}
          noDataMessage="Nenhuma alerta."
        />

        {/* Paginação sempre visível, fora do scroll */}
        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
              perPage={filters.per_page as number}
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
      </Card>
    </PageLayout>
  );
}
