'use client';
import React, { useEffect, useState, useTransition } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { Eye, FileUp, Pencil } from 'lucide-react';
import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { LinkAction, LinkButton } from '~/components/actions';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { Pagination } from '~/components/Pagination';
import { LightingPoint, LightingPointFilters } from '~/interfaces/public-lighting-point';
import { Column, DataTable } from '~/components/DataTable';
import { listLightingPointAction } from '~/app/actions/public-lighting-points';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';

export default function PublicPointPage() {
  const { showError } = useMessageDialog();

  const [filters, setFilters] = useState<LightingPointFilters>({ per_page: 10 });
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [LightingPoints, setLightingPoints] = useState<LightingPoint[]>([]);

  const [isPending, startTransition] = useTransition();

  const columns: Column<LightingPoint>[] = [
    {
      key: 'point_type',
      header: 'Tipo',
      render: (item) => item.point_type,
    },
    {
      key: 'observation',
      header: 'Observação',
      render: (item) => item.observation ?? '-',
    },
    {
      key: 'tag',
      header: 'Etiqueta',
      render: (item) => item.tag,
    },
    {
      key: 'address',
      header: 'Endereço',
      render: (item) => getPublicLightingPointAddress(item),
    },
    {
      key: 'region',
      header: 'Regição',
      render: (item) => item.region ?? '-',
    },
    {
      key: 'group',
      header: 'Grupo',
      render: (item) => item.group?.id ?? '-',
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      render: (item) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.OPERATION_MODES_TEMPORARY_SHOW(item.id)}
              permission="view_management_module"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.OPERATION_MODES_TEMPORARY_EDIT(item.id)}
              permission="edit_management_module"
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-center',
    },
  ];

  useEffect(() => {
    startTransition(async () => {
      try {
        // Limpa o valor do MAC antes de enviar para a API
        const response = await listLightingPointAction(filters);
        if (response.success) {
          setMeta(response.meta ?? null);
          setLinks(response.links ?? null);
          setLightingPoints(response.data ?? []);
        } else {
          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
          return;
        }
      } catch (error) {
        console.error(error);
        // showError('Erro', ['Erro interno ao buscar componentes.']);
        return;
      }
    });
  }, [filters, showError]);

  return (
    <PageLayout
      routeKey={ROUTES.PUBLIC_LIGHTING_POINTS}
      title="Listagem de Pontos IP"
      buttons={
        <LinkButton
          label="Importar Pontos IP"
          href={ROUTES.PUBLIC_LIGHTING_POINTS_IMPORT}
          permission="Import_ippoint_exati"
          icon={<FileUp />}
        />
      }
    >
      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="component-card">
        {/* Filtros */}
        {/* <CardFilters>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchDescription">
              Pesquisar Descrição
            </label>
            <Input
              id="searchDescription"
              placeholder="Pesquisar Descrição"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <SelectFilter
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </CardFilters> */}

        <div className="flex-1 overflow-auto">
          <DataTable<LightingPoint>
            columns={columns}
            data={LightingPoints}
            loading={isPending}
            noDataMessage="Nenhum modo de operação padrão encontrado."
            maxHeight="100%"
          />
        </div>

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
