'use client';
import React, { useEffect, useState, useTransition } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { Card, Checkbox } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { BadgeCase } from '~/components/badge';
import { CardFilters } from '~/components/layout/card-filters';
import { Column, DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PendingParametersFiltersProps,
  PendingParametersProps,
} from '~/interfaces/pending-parameters';
import { listPendingParameters } from '~/app/actions/pending-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

export default function ParameterPendingsPage() {
  const [parameters, setParameters] = useState<PendingParametersProps[]>([]);
  const [selecteds, setSelecteds] = useState<number[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<PendingParametersFiltersProps>({
    origin: '',
    status: '',
    start_date: '',
    end_date: '',
    module: '',
    page: 1,
    per_page: 20,
  });

  const [isPending, startTransition] = useTransition();
  const { showError } = useMessageDialog();

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      console.log(
        'estou executando?',
        parameters.map((item) => item.id),
      );
      setSelecteds(parameters.map((item) => item.id));
    } else {
      setSelecteds([]);
    }
  };

  const toggleSelectOne = (item: PendingParametersProps) => {
    if (selecteds.includes(item.id)) {
      setSelecteds(selecteds.filter((selectedId) => selectedId !== item.id));
    } else {
      setSelecteds([...selecteds, item.id]);
    }
  };

  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await listPendingParameters(filters);
        if (response.success) {
          setParameters(response.data ?? []);
          setMeta(response.meta ?? null);
          setLinks(response.links ?? null);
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

  const columns: Column<PendingParametersProps>[] = [
    {
      key: 'select',
      header: (
        <Checkbox
          checked={selecteds.length === parameters.length && parameters.length > 0}
          onCheckedChange={(checked) => toggleSelectAll(checked === true)}
          title="Selecionar todos"
        />
      ),
      width: 'w-[40px]',
      render: (item) => (
        <div className="flex gap-1 items-center">
          <Checkbox
            checked={selecteds.includes(item.id)}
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
              1: { label: 'Pendente de envio', variant: 'warning' },
              2: { label: 'Em processo de comunicação com o módulo', variant: 'secondary' },
              3: { label: 'Aguardando módulo solicitar dados', variant: 'secondary' },
              4: { label: 'Erro com aplicação', variant: 'danger' },
              5: { label: 'Módulo indisponível', variant: 'info' },
            }}
          />
        </div>
      ),
    },
  ];
  return (
    <PageLayout
      routeKey={ROUTES.PENDING_PARAMETERS}
      title="Pendência de atualização dos parâmetros"
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters breakpoint="lg">teste</CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<PendingParametersProps>
          columns={columns}
          data={parameters}
          loading={isPending}
          noDataMessage="Nenhum perfil encontrado."
        />

        {/* Paginação sempre visível, fora do scroll */}
        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
              perPage={filters.per_page}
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
