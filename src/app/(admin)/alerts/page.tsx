'use client';

import PageLayout from '~/components/layout/PageLayout';

import { useEffect, useState, useTransition } from 'react';
import { Card, Input } from '@/components/ui';
import { Pagination } from '~/components/Pagination';
import { ROUTES } from '~/configs/routes';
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
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { SelectAlertStatusOption } from './helpers/select-options';

export default function AlertPage() {
  const [alerts, setAlerts] = useState<AlertProps[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<AlertFiltersProps>({
    search: '',
    status: '',
    start_date: '',
    end_date: '',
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
      key: 'date_time_registration',
      header: 'Data e Hora',
      width: 'w-[170px]',
      render: (item) => item.date_time_registration,
    },
    {
      key: 'id',
      header: 'ID Alerta',
      width: 'w-[60px]',
      className: 'text-center',
      render: (item) => <div className="text-center">{item.id}</div>,
    },
    {
      key: 'address',
      header: 'Endereço',
      render: (item) => (
        <div className="text-nowrap">
          {getPublicLightingPointAddress(item.public_lighting_point[0])}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[220px]',
      className: 'text-center',
      render: (item) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={item.status}
            cases={{
              1: { label: 'Não verificado', variant: 'secondary' },
              2: { label: 'Furto constatado e mitigado', variant: 'primary' },
              3: { label: 'Furto constatado e não mitigado', variant: 'danger' },
              4: { label: 'Falso positivo', variant: 'warning' },
            }}
            nowrap
          />
        </div>
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      className: 'text-center',
      render: (item) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.ALERTS_SHOW(item?.id as number)}
              permission="view_alert"
              icon={<Eye className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <PageLayout routeKey={ROUTES.ALERTS} title="Listagem de Alertas">
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
          {/* Filtro descrição */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
              Pesquisar endereço
            </label>
            <Input
              id="search"
              placeholder="Etiqueta ou Endereço"
              value={filters?.search}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  search: e.target.value,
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
            options={[...SelectAlertStatusOption, { label: 'Todos', value: '0' }]}
            defaultValue="0"
          />
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Data Inicial */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="start_date">
                Data Inicial
              </label>
              <Input
                id="start_date"
                placeholder="Data Inicial"
                type="date"
                value={filters?.start_date}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    start_date: e.target.value,
                    page: 1,
                  }));
                }}
                className="w-[150px]"
              />
            </div>

            {/* Data Final */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="end_date">
                Data Final
              </label>
              <Input
                id="end_date"
                placeholder="Data Final"
                type="date"
                value={filters?.end_date}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    end_date: e.target.value,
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
