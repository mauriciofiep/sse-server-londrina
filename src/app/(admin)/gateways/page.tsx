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
import { Badge, BadgeCase } from '~/components/badge';

export default function GatewayPage() {
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<GatewayFiltersProps>({
    search: '',
    status: '',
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
      key: 'code',
      header: 'Código (Endereço MAC)',
      width: 'w-[200px]',
      render: (item) => item.code,
    },
    {
      key: 'location',
      header: 'Localização',
      render: (item) => `AV DEZ DE DEZEMBRO - SUL - ${item.public_lighting_point.tag}...`,
    },
    {
      key: 'public_lighting_point',
      header: 'Ponto IP Vinculado',
      width: 'w-[100px]',
      render: (item) => item.public_lighting_point.code,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (item) => (
        <BadgeCase
          value={item.status}
          cases={{
            1: { label: 'Ativo', variant: 'success' },
            0: { label: 'Inativo', variant: 'danger' },
          }}
          rounded="md"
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
      className: 'text-right',
    },
  ];

  const handleDownload = () => {
    alert('download do excel');
  };
  return (
    <PageLayout
      routeKey={ROUTES.GATEWAYS}
      title="Listagem de configurações de Gateways"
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
        <CardFilters>
          {/* Filtro descrição */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="searchName">
              Pesquisar
            </label>
            <Input
              id="search"
              placeholder="código do gateway, Código do ponto IP ou Endereço"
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
          />

          {/* Filtro de Status */}
          <SelectFilter
            placeholder="Pontos ip"
            value={filters?.status ?? ''}
            options={[
              { value: '00', label: 'Todos' },
              { value: '1', label: 'Ponto 1' },
              { value: '2', label: 'Ponto 2' },
            ]}
            defaultValue="00"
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
