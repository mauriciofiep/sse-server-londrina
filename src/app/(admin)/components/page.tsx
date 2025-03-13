'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { listAction as getComponentsAction, listTypes } from '~/app/actions/components';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Component, ComponentType } from '~/interfaces/components';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { LinkAction, LinkButton } from '~/components/actions';
import PageHeader from '~/components/PageHeader';
import { AuthorizeRoute } from '~/components/AuthorizeRoute';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { CardFilters } from '~/components/layout/card-filters';

export default function ComponentsPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [component_type_id, setComponentTypeId] = useState('');
  const { showError } = useMessageDialog();

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [types, setTypes] = useState<ComponentType[]>([]);
  const [components, setComponents] = useState<Component[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Carrega os tipos de componentes
  useEffect(() => {
    async function loadTypes() {
      const response = await listTypes();
      if (response.success && response.data) {
        setTypes(response.data ?? []);
      } else {
        showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        return;
      }
    }
    loadTypes();
  }, [router, showError]);

  // Carrega a lista de componentes
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getComponentsAction({
          name,
          component_type_id,
          status,
          page,
          per_page: perPage,
        });
        if (response.success && response.data) {
          setComponents(response.data ?? []);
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
  }, [name, status, component_type_id, page, perPage, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<Component>[] = [
    {
      key: 'tipo',
      header: 'Tipo',
      width: 'w-[200px]',
      render: (component) => component.component_type,
    },
    {
      key: 'modelo',
      header: 'Modelo',
      width: 'w-[200px]',
      render: (component) => component.name,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (component) => {
        const label = getStatusLabel(component.status);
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
      render: (component) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.COMPONENTS_SHOW(component.id)}
              permission="view_component"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.COMPONENTS_EDIT(component.id)}
              permission="edit_component"
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <AuthorizeRoute routeKey={ROUTES.COMPONENTS}>
      <div className="flex flex-col flex-1 min-h-0">
        <PageHeader
          title={'Listagem de Componentes'}
          buttons={
            <LinkButton
              label="Novo Componente"
              href={ROUTES.COMPONENTS_NEW}
              permission="create_component"
              icon={<CirclePlus />}
            />
          }
        />

        {/* Card que envolve filtros, tabela e paginação */}
        <Card className="flex flex-col p-4 max-h-[calc(100vh-150px)] overflow-hidden">
          {/* Filtros */}
          <CardFilters>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1" htmlFor="searchName">
                Pesquisar
              </label>
              <Input
                id="searchName"
                placeholder="Pesquisar Modelo"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            {/* Tipo do Componente */}
            <SelectFilter
              label="Tipo do Componente"
              value={component_type_id}
              onChange={(val) => {
                setComponentTypeId(val === '0' ? '' : val);
                setPage(1);
              }}
              options={[
                { value: '0', label: 'Todos' },
                ...types.map((p) => ({ value: p.id.toString(), label: p.name })),
              ]}
              defaultValue="0"
            />

            {/* Status */}
            <SelectFilter
              value={status}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
            />
          </CardFilters>

          {/* Espaço rolável da tabela */}
          <div className="mt-4 overflow-auto">
            <DataTable<Component>
              columns={columns}
              data={components}
              loading={isPending}
              noDataMessage="Nenhum componente encontrado."
              maxHeight="100%"
            />
          </div>

          {/* Paginação sempre visível, fora do scroll */}
          {meta && links && (
            <div className="mt-4">
              <Pagination
                meta={meta}
                links={links}
                perPage={perPage}
                onPageChange={(p) => setPage(p)}
                onPerPageChange={(pp) => {
                  setPerPage(pp);
                  setPage(1);
                }}
              />
            </div>
          )}
        </Card>
      </div>
    </AuthorizeRoute>
  );
}
