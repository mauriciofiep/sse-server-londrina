'use client';

import { useEffect, useState, useTransition } from 'react';
import {
  Input,
  Card,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
  SelectLabel,
  SelectGroup,
} from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getComponentsAction, listTypes } from '~/app/actions/components';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Component, ComponentType } from '~/interfaces/components';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';

export default function ComponentsPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [component_type_id, setComponentTypeId] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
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
        setTypes(response.data.data!);
      } else {
        setErrorMessage(response.error ?? 'Erro ao carregar tipos de componentes');
      }
    }
    loadTypes();
  }, [router]);

  // Carrega a lista de componentes
  useEffect(() => {
    const fetchData = async () => {
      startTransition(async () => {
        try {
          const response = await getComponentsAction({
            name,
            component_type_id,
            status,
            page,
            per_page: perPage,
          });

          if (response.success) {
            setComponents(response.data?.data ?? []);
            setMeta(response.data?.meta ?? null);
            setLinks(response.data?.links ?? null);
          } else {
            setErrorMessage(response.error ?? '');
          }
        } catch (error) {
          console.error(error);
          setErrorMessage('Erro interno ao buscar componentes.');
        }
      });
    };

    fetchData();
  }, [name, status, component_type_id, perPage, page]);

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
            <ShowButton href={ROUTES.COMPONENTS_SHOW(component.id)} permission="view_component" />
            <EditButton href={ROUTES.COMPONENTS_EDIT(component.id)} permission="edit_component" />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Componentes</h1>
        <CreateButton
          name="Novo Componente"
          href={ROUTES.COMPONENTS_NEW}
          permission="create_component"
        />
      </div>

      {/* Card que envolve todo o conteúdo */}
      <Card className="mt-4 p-4 flex flex-col" style={{ height: 'calc(100vh - 150px)' }}>
        {/* Filtros */}
        <div className="flex flex-row space-x-4">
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
          <div className="w-48">
            <label className="block text-sm font-medium mb-1" htmlFor="selectComponentType">
              Tipo do Componente
            </label>
            <Select
              onValueChange={(val: string) => {
                if (val === '0') {
                  setComponentTypeId('');
                } else {
                  setComponentTypeId(val);
                }
                setPage(1);
              }}
              value={component_type_id || '0'}
            >
              <SelectTrigger id="selectComponentType">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Tipo do Componente</SelectLabel>
                  <SelectItem value="0">Todos</SelectItem>
                  {types.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <SelectFilter
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </div>

        {/* Separador para dar espaço entre filtros e tabela */}
        <div className="mt-4 flex-1 overflow-hidden">
          <DataTable<Component>
            columns={columns}
            data={components}
            loading={isPending}
            error={errorMessage}
            noDataMessage="Nenhum componente encontrado."
            // Aqui deixamos "100%" pois esse container tem flex-1 e overflow-hidden
            maxHeight="100%"
          />
        </div>

        {/* Paginação abaixo (fora da área rolável) */}
        {meta && links && (
          <div className="pt-4">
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
  );
}
