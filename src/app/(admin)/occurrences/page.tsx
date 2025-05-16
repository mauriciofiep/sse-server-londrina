'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { LinkAction } from '@/components/actions';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Eye } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { CardFilters } from '~/components/layout/card-filters';
import { BadgeCase } from '~/components/badge';
import { OccurrenceFiltersProps, OccurrenceProps } from '~/interfaces/occurrences';
import { listOccurrenceAction } from '~/app/actions/occurrences';
import { getOccurrenceLabel, SelectStatusOption, SelectTypeOption } from './helpers/select-options';
import { formatMacAddress } from '~/misc/format';

export default function OccurrencesPage() {
  const { showError } = useMessageDialog();

  const [filters, setFilters] = useState<OccurrenceFiltersProps>({});

  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [occurrences, setOccurrences] = useState<OccurrenceProps[]>([]);

  const [isPending, startTransition] = useTransition();

  // Carrega a lista
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await listOccurrenceAction(filters);
        if (response.success) {
          setMeta(response.meta ?? null);
          setLinks(response.links ?? null);
          setOccurrences(response.data ?? []);
        } else {
          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
          return;
        }
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar componentes.']);
        return;
      }
    });
  }, [filters, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<OccurrenceProps>[] = [
    {
      key: 'date_time_registration',
      header: 'Data e Hora',
      width: 'w-[200px]',
      render: (item) => <div className="text-nowrap">{item.date_time_registration}</div>,
    },
    {
      key: 'id',
      header: 'ID Ocorrência',
      className: 'text-center w-[120px]',
      render: (item) => <div className="text-center">{item.id}</div>,
    },
    {
      key: 'type',
      header: 'Tipo',
      className: 'w-[100px]',
      render: (item) => <div className="text-nowrap">{getOccurrenceLabel(item.type)}</div>,
    },
    {
      key: 'public_lighting_point',
      header: 'Etiqueta do ponto IP',
      className: 'text-center w-[200px]',
      render: (item) => <div className="text-center">{item.public_lighting_point.tag}</div>,
    },

    {
      key: 'gateway',
      header: 'Mac do dispositivo',
      className: 'text-center w-[200px]',
      render: (item) => (
        <div className="flex items-center justify-center">
          {item.gateway.mac
            ? formatMacAddress(String(item.gateway.mac))
            : item.remote_management_module.mac
              ? formatMacAddress(String(item.remote_management_module.mac))
              : ''}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[120px]',
      className: 'text-center',
      render: (item) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={item.status}
            cases={{
              0: { label: 'Não enviada', variant: 'warning' },
              1: { label: 'Aberta', variant: 'primary' },
              2: { label: 'Fechada', variant: 'danger' },
              3: { label: 'Cancelada', variant: 'secondary' },
            }}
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
          <LinkAction
            href={ROUTES.OCCURRENCES_SHOW(item.id)}
            permission="view_occurrences"
            icon={<Eye className="cursor-pointer" />}
          />
        </div>
      ),
    },
  ];

  return (
    <PageLayout routeKey={ROUTES.OCCURRENCES} title="Listagem de Ocorrências">
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters breakpoint="md">
          {/* Filtro descrição */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
              Pesquisar
            </label>
            <Input
              id="search"
              placeholder="Pesquisar por ID da Ocorrência, Código do Gateway, Código do Dispositivo"
              value={filters?.search}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  search: e.target.value,
                  page: 1,
                }));
              }}
              className="w-full"
            />
          </div>

          {/* Filtro de Status */}
          <SelectFilter
            label="Tipo"
            value={filters?.type ?? ''}
            onChange={(val) => {
              setFilters((prev) => ({
                ...prev,
                type: val,
                page: 1,
              }));
            }}
            options={[{ value: '50', label: 'Todos' }, ...SelectTypeOption]}
            defaultValue="50"
          />

          {/* Filtro de Modo de Operação */}
          <SelectFilter
            value={filters?.status ?? ''}
            onChange={(val) => {
              setFilters((prev) => ({
                ...prev,
                status: val,
                page: 1,
              }));
            }}
            options={[{ value: '51', label: 'Todos' }, ...SelectStatusOption]}
            defaultValue="51"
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
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
                Data Final
              </label>
              <Input
                id="endDate"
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
        <DataTable<OccurrenceProps>
          columns={columns}
          data={occurrences}
          loading={isPending}
          noDataMessage="Nenhuma ocorrência encontrado."
        />

        {/* Paginação sempre visível, fora do scroll */}
        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
              perPage={filters.per_page ?? 10}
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
