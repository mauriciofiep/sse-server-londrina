// app/(admin)/users/page.tsx

'use client';

import PageLayout from '~/components/layout/PageLayout';

import { useEffect, useState, useTransition } from 'react';
import { Card, Input } from '@/components/ui';
import { Pagination } from '~/components/Pagination';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import { LinkAction, LinkButton } from '~/components/actions';
import { CardFilters } from '~/components/layout/card-filters';
import { Telemanagement } from '~/interfaces/telemanagement-params';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { getTelemanagementsAction } from '~/app/actions/telemanagement-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

interface FiltersProps {
  status: string;
  description: string;
  page: number;
  per_page: number;
}
export default function TelemanagementPage() {
  const [telemanagements, setTelemanagements] = useState<Telemanagement[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [filters, setFilters] = useState<FiltersProps>({
    description: '',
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
        const response = await getTelemanagementsAction(filters);
        if (response.success) {
          setTelemanagements(response.data ?? []);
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
  const columns: Column<Telemanagement>[] = [
    {
      key: 'description',
      header: 'Descrição',
      width: 'w-[200px]',
      render: (telemanagement) => telemanagement.description,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (telemanagement) => {
        const label = getStatusLabel(telemanagement.status);
        return label === 'Ativo' ? (
          <span className="text-green-600 font-semibold">Ativo</span>
        ) : (
          <span className="text-red-600 font-semibold">Inativo</span>
        );
      },
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[150px]',
      render: (user) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.PARAMETERS_TELEMANAGEMENT_SHOW(user.id)}
              permission="view_parameters_telemanagement"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.PARAMETERS_TELEMANAGEMENT_EDIT(user.id)}
              permission="edit_parameters_telemanagement"
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <PageLayout
      routeKey={ROUTES.PARAMETERS_TELEMANAGEMENT}
      title="Listagem de configurações de Parâmetros de Telegestão"
      buttons={
        <LinkButton
          label="Nova Configuração"
          href={ROUTES.PARAMETERS_TELEMANAGEMENT_NEW}
          permission="create_parameters_telemanagement"
          icon={<CirclePlus />}
        />
      }
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
          {/* Filtro descrição */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="searchName">
              Pesquisar Descrição
            </label>
            <Input
              id="searchDescription"
              placeholder="Pesquisar Descrição"
              value={filters?.description}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  description: e.target.value,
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
        </CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<Telemanagement>
          columns={columns}
          data={telemanagements}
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
