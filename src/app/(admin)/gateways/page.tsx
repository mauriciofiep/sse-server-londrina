'use client';

import PageLayout from '~/components/layout/PageLayout';

import { useEffect, useState, useTransition } from 'react';
import { Button, Card, Input } from '@/components/ui';
import { Pagination } from '~/components/Pagination';
import { ROUTES } from '~/configs/routes';
import { CirclePlus, DownloadCloudIcon, Eye, Pencil } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import { LinkAction, LinkButton } from '~/components/actions';
import { CardFilters } from '~/components/layout/card-filters';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { SelectFilter } from '~/components/SelectFilter';

import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Gateway, GatewayFiltersProps } from '~/interfaces/gateways';
import { getGatewaysAction } from '~/app/actions/gateways';
import { Authorize } from '~/components/Authorize';
import { BadgeCase } from '~/components/badge';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { downloadFile } from '~/misc/download-file';
import { formatMacAddress } from '~/misc/format';

export default function GatewayPage() {
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<GatewayFiltersProps>({
    search: '',
    mac: '',
    status: '',
    linked: '',
    page: 1,
    per_page: 10,
  });

  const [isPending, startTransition] = useTransition();
  const { showError } = useMessageDialog();

  // Carrega a lista de Configurações
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getGatewaysAction(filters);
        if (response.success) {
          setGateways(response.data ?? []);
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

  // Defina as colunas para o DataTable
  const columns: Column<Gateway>[] = [
    {
      key: 'mac',
      header: 'Código (Endereço MAC)',
      width: 'w-[200px]',
      render: (item) => formatMacAddress(item.mac),
    },
    {
      key: 'location',
      header: 'Localização',
      render: (item) => getPublicLightingPointAddress(item.public_lighting_points),
    },
    {
      key: 'public_lighting_point',
      header: 'Ponto IP Vinculado',
      width: 'w-[160px]',
      className: 'text-center',
      render: (item) => (
        <div className="text-center">{item?.public_lighting_points?.tag ?? '---'}</div>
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
              1: { label: 'Ativo', variant: 'success' },
              0: { label: 'Inativo', variant: 'danger' },
            }}
            rounded="md"
          />
        </div>
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      render: (item) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.GATEWAYS_SHOW(item.id!)}
              permission="view_gateway"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.GATEWAYS_EDIT(item.id!)}
              permission="edit_gateway"
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-center',
    },
  ];

  const handleDownload = async () => {
    await downloadFile('/gateways/export', {
      type: 'xlsx',
      filename: 'gateways.xlsx',
      onError: (error) => {
        showError('Erro', [`Falha no download: ${error.message}`]);
      },
    });
  };

  return (
    <PageLayout
      routeKey={ROUTES.GATEWAYS}
      title="Listagem de Gateways"
      buttons={
        <div className="flex gap-2">
          <Authorize permission={'export_edit_gateway'}>
            <Button variant="outlineGreen" onClick={handleDownload}>
              <DownloadCloudIcon />
              Exportar em Excel
            </Button>
          </Authorize>

          <LinkButton
            label="Novo Gateway"
            href={ROUTES.GATEWAYS_NEW}
            permission="create_gateway"
            icon={<CirclePlus />}
          />
        </div>
      }
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters breakpoint="lg">
          {/* Filtro Endereço */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="search">
              Pesquisar
            </label>
            <Input
              id="search"
              placeholder="Código do ponto IP ou Endereço"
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

          {/* Filtro mac */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 tex-nowrap" htmlFor="searchMac">
              Pesquisar Código do Gateway
            </label>
            <Input
              id="searchMac"
              placeholder="Pesquisar MAC"
              value={filters?.mac}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  mac: e.target.value,
                  page: 1,
                }));
              }}
            />
          </div>

          {/* Filtro Endereço */}
          <div className="flex-1">
            <SelectFilter
              label="Vinculado a Ponto IP"
              value={String(filters?.linked ?? '')}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  linked: val,
                  page: 1,
                }));
              }}
              options={[
                { value: '99', label: 'Todos' },
                { value: '1', label: 'Sim' },
                { value: '0', label: 'Não' },
              ]}
              defaultValue="99"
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
        </CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<Gateway>
          columns={columns}
          data={gateways}
          loading={isPending}
          noDataMessage="Nenhuma configuração encontrado."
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
    </PageLayout>
  );
}
