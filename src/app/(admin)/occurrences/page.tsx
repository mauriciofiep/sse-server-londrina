'use client';

import { LinkAction } from '@/components/actions';
import { Card } from '@/components/ui';
import { Eye } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { listOccurrenceAction } from '~/app/actions/occurrences';
import { Column, DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { BadgeCase } from '~/components/badge';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { OccurrenceFiltersProps, OccurrenceProps } from '~/interfaces/occurrences';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { apiFormatDate } from '~/misc/api-format-date';
import { formatMacAddress } from '~/misc/format';
import { OccurrenceListFilters } from './components/occurrence-filters';

export default function OccurrencesPage() {
  const { showError } = useMessageDialog();

  const [filters, setFilters] = useState<OccurrenceFiltersProps>({});

  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [occurrences, setOccurrences] = useState<OccurrenceProps[]>([]);

  const [isPending, startTransition] = useTransition();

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

  const columns: Column<OccurrenceProps>[] = [
    {
      key: 'type',
      header: 'Tipo',
      render: (item) => item.type_label,
    },
    {
      key: 'sub_type',
      header: 'Subtipo',
      render: (item) => item.sub_type_label,
    },
    {
      key: 'public_lighting_point',
      header: 'Etiqueta ponto IP',
      className: 'text-center min-w-[110px]',
      render: (item) => <div className="text-center">{item.public_lighting_point.tag}</div>,
    },
    {
      key: 'id',
      header: 'ID Ocorrência',
      className: 'text-center min-w-[110px]',
      render: (item) => <div className="text-center">{item.id}</div>,
    },
    {
      key: 'gateway',
      header: 'Código do dispositivo',
      className: 'text-center',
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
      key: 'date_time_registration',
      header: 'Data e Hora',
      render: (item) => apiFormatDate({ date: item.date_time_registration }),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'text-center',
      render: (item) => (
        <div className="flex items-center justify-center text-nowrap">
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
        <OccurrenceListFilters filters={filters} setFilters={setFilters} />

        <DataTable<OccurrenceProps>
          columns={columns}
          data={occurrences}
          loading={isPending}
          noDataMessage="Nenhuma ocorrência encontrado."
        />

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
