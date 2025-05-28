'use client';
import React, { useState } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { Eye, FileUp, Pencil } from 'lucide-react';
import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { LinkAction, LinkButton } from '~/components/actions';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { Pagination } from '~/components/Pagination';
import {
  DefaultPublicLightingPoint,
  LightingPointFilters,
} from '~/interfaces/public-lighting-point';
import { Column, DataTable } from '~/components/DataTable';

export default function PublicPointPage() {
  const [filters, setFilters] = useState<LightingPointFilters>({});
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const columns: Column<DefaultPublicLightingPoint>[] = [
    {
      key: 'type',
      header: 'Tipo',
      render: (item) => {
        console.log(item);
        return 'Ornamento';
      },
    },
    {
      key: 'observation',
      header: 'Observação',
      render: (item) => {
        console.log(item);
        return 'Atenção 1';
      },
    },
    {
      key: 'tag',
      header: 'Etiqueta',
      render: (item) => {
        console.log(item);
        return '010000';
      },
    },
    {
      key: 'address',
      header: 'Endereço',
      render: (item) => {
        console.log(item);
        return 'Avenida 123, centro';
      },
    },
    {
      key: 'region',
      header: 'Regição',
      render: (item) => {
        console.log(item);
        return 'leste';
      },
    },
    {
      key: 'group',
      header: 'Grupo',
      render: (item) => {
        console.log(item);
        return 'Grupo 1';
      },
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
          <DataTable<DefaultPublicLightingPoint>
            columns={columns}
            data={[
              {
                id: 1,
                city: 'São Paulo',
                state: 'SP',
                public_place: 'Rua das Flores',
                number: 123,
                neighborhood: 'Centro',
                observation: 'Próximo ao mercado',
                tag: 1001,
                point_type: 'Poste',
                is_risk_area_for_wining_theft: true,
                consumer_unit_code: 567890,
                photo_lighting_point: 'https://example.com/photo1.jpg',
                latitude: '-23.550520',
                longitude: '-46.633308',
                region: 'Sudeste',
                postal_code: 22021001,
                selected: true,
                abnormality: false,
                status: 1,
              },
              {
                id: 2,
                city: 'Rio de Janeiro',
                state: 'RJ',
                public_place: 'Avenida Atlântica',
                number: 456,
                neighborhood: 'Copacabana',
                observation: 'Em frente ao hotel',
                tag: 1002,
                point_type: 'Poste Decorativo',
                is_risk_area_for_wining_theft: false,
                consumer_unit_code: 987654,
                photo_lighting_point: 'https://example.com/photo2.jpg',
                latitude: '-22.971964',
                longitude: '-43.182230',
                region: 'Sudeste',
                postal_code: 22021001,
                selected: false,
                abnormality: true,
                status: 2,
              },
            ]}
            // loading={isPending}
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
