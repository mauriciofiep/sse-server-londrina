// app/(admin)/components/page.tsx
'use client';

import { useEffect, useState, useTransition } from 'react';
import {
  Input,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
  SelectLabel,
  SelectGroup,
} from '@/components/ui';
import { StatusSelect } from '@/components/StatusSelect';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getComponentsAction, listTypes } from '~/app/actions/components';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Component, ComponentType } from '~/interfaces/components';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';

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

  // Carregar tipos de components para o select
  useEffect(() => {
    async function loadTypes() {
      const response = await listTypes(); // Ajuste se necessário
      if (response.success && response.data) {
        // response.data.data é a lista de tipos de components
        setTypes(response.data.data!);
      } else {
        setTypes([]);
        // setErrorMessage(response.error ?? 'Erro ao carregar tipos de componentes');
      }
    }

    loadTypes();
  }, [router]);

  useEffect(() => {
    const fetchData = async () => {
      startTransition(async () => {
        try {
          if (component_type_id === '0') {
            setComponentTypeId('');
          }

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
        }
      });
    };

    fetchData();
  }, [name, status, component_type_id, perPage, page]);

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Componentes</h1>
        <CreateButton
          href={ROUTES.COMPONENTS_NEW}
          permission="create_component" // Ajuste a permissão de acordo com sua lógica
        />
      </div>

      {/* Campos de pesquisa */}
      <Card className="mt-4 p-4">
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchName">
              Pesquisar
            </label>
            <div className="relative">
              <Input
                id="searchName"
                placeholder="Pesquisar Modelo"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          {/* select de lista de tipos de components para filtrar os componentes */}
          <div className="w-48">
            <label className="block text-sm font-medium mb-1" htmlFor="selectComponentType">
              Tipo do Componente
            </label>
            <Select
              onValueChange={(val: string) => {
                const selectedId = val;
                setComponentTypeId(selectedId);
                setPage(1);
              }}
              value={component_type_id === '0' ? '' : component_type_id.toString()}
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

          <StatusSelect
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </div>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] font-semibold">Tipo</TableHead>
                <TableHead className="w-[200px] font-semibold">Modelo</TableHead>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold text-right">Operações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {components.map((component) => (
                <TableRow key={component.id}>
                  <TableCell>{component.component_type}</TableCell>
                  <TableCell>{component.name}</TableCell>
                  <TableCell>
                    {getStatusLabel(component.status) === 'Ativo' ? (
                      <span className="text-green-600 font-semibold">Ativo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inativo</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center space-x-2">
                      <ShowButton
                        href={ROUTES.COMPONENTS_SHOW(component.id)}
                        permission="view_component" // Ajuste a permissão de acordo com sua lógica
                      />
                      <EditButton
                        href={ROUTES.COMPONENTS_EDIT(component.id)}
                        permission="edit_component" // Ajuste a permissão de acordo com sua lógica
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!errorMessage && !isPending && components.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    Nenhum componente encontrado.
                  </TableCell>
                </TableRow>
              )}
              {isPending && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Carregando...
                  </TableCell>
                </TableRow>
              )}
              {errorMessage && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-red-500">
                    {errorMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginação */}
        {meta && links && (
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
        )}
      </Card>
    </div>
  );
}
