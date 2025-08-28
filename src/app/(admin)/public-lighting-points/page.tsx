'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState, useTransition } from 'react';
import Modal from '~/components/Modal';
import PageLayout from '~/components/layout/PageLayout';

import { Eye, FileUp, MapIcon, Pencil, Zap } from 'lucide-react';
import { TbCloudSearch } from 'react-icons/tb';
import { getGroupsAction } from '~/app/actions/group';
import { listAction as listLuminairesAction } from '~/app/actions/luminaires';
import { listLightingPointAction } from '~/app/actions/public-lighting-points';
import { Column, DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { ActionButton, LinkAction, LinkButton } from '~/components/actions';
import { BadgeCase } from '~/components/badge';
import { CardFilters } from '~/components/layout/card-filters';
import { Card, Input } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { POINT_TYPE_BADGE_CASES } from '~/constants/point';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { Group } from '~/interfaces/group';
import { Luminaire } from '~/interfaces/luminaires';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { LightingPoint, LightingPointFilters } from '~/interfaces/public-lighting-point';
import { validateApiResponses } from '~/misc/api-error-handler';
import { buildSelectOptions } from '~/misc/build-select-options';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { basePointTypeOptions, baseRegionOptions } from './helpers/select-options';

const MapPositionDirectionPicker = dynamic(
  () => import('./components/form-components/map-position-direction-picker'),
  {
    ssr: false,
  },
);

export default function PublicPointPage() {
  const { showError } = useMessageDialog();
  const perPage = config.pagination.perPage;

  const [filters, setFilters] = useState<LightingPointFilters>({
    per_page: perPage,
  });
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [showMap, setShowMap] = useState<boolean>(false);
  const [selectedPoint, setSelectedPoint] = useState<LightingPoint | null>(null);

  const [LightingPoints, setLightingPoints] = useState<LightingPoint[]>([]);
  const [groupOptions, setGroupOptions] = useState<DefaultSelectOptions[]>([
    { label: 'Todos', value: '0' },
  ]);

  const [luminaireTypeOptions, setLuminaireTypeOptions] = useState<DefaultSelectOptions[]>([
    { label: 'Todos', value: '0' },
  ]);

  const [isPending, startTransition] = useTransition();

  const columns = useMemo(
    (): Column<LightingPoint>[] => [
      {
        key: 'point_type',
        header: 'Tipo',
        render: (item) => {
          return (
            <BadgeCase
              value={item.point_type}
              cases={POINT_TYPE_BADGE_CASES}
              defaultCase={{ label: '-', variant: 'light' }}
            />
          );
        },
      },
      {
        key: 'tag',
        header: 'Etiqueta',
        render: (item) => item.tag,
      },
      {
        key: 'address',
        header: 'Endereço',
        width: 'min-w-[250px]',
        render: (item) => getPublicLightingPointAddress(item),
      },
      {
        key: 'region',
        header: 'Região',
        render: (item) => item.region ?? '-',
      },
      {
        key: 'group',
        header: 'Grupo',
        className: 'text-nowrap',
        render: (item) => <span className="text-nowrap">{item.group?.name ?? '-'}</span>,
      },
      {
        key: 'operacoes',
        header: 'Operações',
        width: 'w-[90px]',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center gap-3">
              <LinkAction
                href={ROUTES.PUBLIC_LIGHTING_POINTS_SHOW(item.id)}
                permission="view_ip_point"
                icon={<Eye className="cursor-pointer" />}
              />
              <LinkAction
                href={ROUTES.PUBLIC_LIGHTING_POINTS_EDIT(item.id)}
                permission="edit_ip_point"
                icon={<Pencil className="cursor-pointer" />}
              />

              <ActionButton
                permission="view_ip_point"
                icon={<MapIcon />}
                variant="actionLink"
                onClick={() => {
                  setSelectedPoint(item);
                  setShowMap(true);
                }}
                className="p-0"
              />

              <ActionButton
                permission="view_received_data_ip_point"
                icon={<TbCloudSearch />}
                variant="actionLink"
                onClick={() => {
                  console.log('visualizar dados recebidos');
                }}
                className="p-0"
              />

              <ActionButton
                permission="view_energy_consumption"
                icon={<Zap />}
                variant="actionLink"
                onClick={() => {
                  console.log('visualizar dados recebidos');
                }}
                className="p-0"
              />
            </div>
          </div>
        ),
        className: 'text-center',
      },
    ],
    [],
  );

  useEffect(() => {
    startTransition(async () => {
      try {
        const [lightingPointRes, groupRes, luminaireRes] = await Promise.all([
          listLightingPointAction(filters),
          getGroupsAction({ per_page: 1000 }),
          listLuminairesAction({ per_page: 1000 }),
        ]);

        validateApiResponses([lightingPointRes, groupRes, luminaireRes]);

        setMeta(lightingPointRes.meta);
        setLinks(lightingPointRes.links);
        setLightingPoints(lightingPointRes?.data ?? []);
        setGroupOptions(
          buildSelectOptions<Group>({
            items: groupRes?.data ?? [],
            valueKey: 'id',
            labelKey: 'name',
            defaultValue: '0',
            defaultLabel: 'Todos',
            childrenKey: 'sub_groups',
          }),
        );
        setLuminaireTypeOptions(
          buildSelectOptions<Luminaire>({
            items: luminaireRes?.data ?? [],
            valueKey: 'id',
            labelKey: 'model',
            defaultValue: '0',
            defaultLabel: 'Todos',
          }),
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Erro interno ao buscar o Ponto IP.';
        showError('Erro', [errorMessage]);
        return;
      }
    });
  }, [filters, selectedPoint, showError]);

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
        <CardFilters breakpoint="md">
          {/* Filtro descrição */}
          <div className="flex-1 md:min-w-[180px]">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
              Pesquisar Endereço
            </label>
            <Input
              id="search"
              placeholder="Buscar por endereço"
              value={filters?.address}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  address: e.target.value,
                  page: 1,
                }));
              }}
              className="w-full"
            />
          </div>

          <div className="flex-1 md:min-w-[180px]">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
              Pesquisar Etiqueta
            </label>
            <Input
              id="search"
              placeholder="Buscar por Etiqueta"
              value={filters?.tag}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  tag: e.target.value,
                  page: 1,
                }));
              }}
              className="w-full"
            />
          </div>

          {/* Filtro de Tipo */}
          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Tipo do ponto"
              value={filters?.point_type ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  point_type: val,
                  page: 1,
                }));
              }}
              options={[...[{ label: 'Todos', value: '0' }], ...basePointTypeOptions]}
              defaultValue="0"
              responsive
            />
          </div>

          {/* Filtro de Região */}
          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Região"
              value={filters?.region ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  region: val,
                  page: 1,
                }));
              }}
              options={[...[{ label: 'Todos', value: '0' }], ...baseRegionOptions]}
              defaultValue="0"
              responsive
            />
          </div>

          {/* Filtro de Modelo */}
          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Modelo da luminária"
              value={filters?.type_luminaire ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  type_luminaire: val,
                  page: 1,
                }));
              }}
              options={luminaireTypeOptions}
              defaultValue="0"
              responsive
            />
          </div>

          {/* Filtro de grupo*/}
          <div className="flex-1 md:min-w-[180px]">
            <SelectFilter
              label="Grupo"
              value={filters?.group_id ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  group_id: val,
                  page: 1,
                }));
              }}
              options={groupOptions}
              defaultValue="0"
              responsive
            />
          </div>
        </CardFilters>

        <DataTable<LightingPoint>
          columns={columns}
          data={LightingPoints}
          loading={isPending}
          noDataMessage="Nenhum ponto de iluminação pública encontrado."
          maxHeight="100%"
        />

        {/* Paginação sempre visível, fora do scroll */}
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
      </Card>
      <Modal open={showMap} title="Modal Title" size="map" onClose={() => setShowMap(!showMap)}>
        {selectedPoint && (
          <MapPositionDirectionPicker
            lat={parseFloat(selectedPoint.latitude)}
            lng={parseFloat(selectedPoint.longitude)}
            color="blue"
            readOnly
          />
        )}
      </Modal>
    </PageLayout>
  );
}
