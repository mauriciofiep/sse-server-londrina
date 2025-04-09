'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card, Checkbox } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { ActionButton, LinkAction } from '@/components/actions';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Eye, Pencil } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { CardFilters } from '~/components/layout/card-filters';
import {
  OperationModeOption,
  OperationModeTemporary,
  TemporaryFiltersProps,
} from '~/interfaces/operation-mode-temporary';
import { Label } from '@radix-ui/react-dropdown-menu';
import {
  DeleteTemporaryAction,
  listTemporaryAction,
} from '~/app/actions/operation-modes-temporary';
import { format } from 'date-fns';
import { FaRegTrashCan } from 'react-icons/fa6';
import { BadgeCase } from '~/components/badge';

export default function ModulesPage() {
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const [filters, setFilters] = useState<TemporaryFiltersProps>({});

  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [temporaryModes, setTemporaryModes] = useState<OperationModeTemporary[]>([]);

  const [isPending, startTransition] = useTransition();

  const SelectOperationMode: OperationModeOption[] = [
    { label: 'Liga', value: 'L' },
    { label: 'Desliga', value: 'D' },
    { label: 'Dimerização', value: 'P' },
  ];

  const handleCheckboxChange = (mode: string, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      functioning_mode: checked
        ? [...(prev.functioning_mode || []), mode]
        : (prev.functioning_mode || []).filter((item) => item !== mode),
      page: 1,
    }));
  };

  // Carrega a lista
  useEffect(() => {
    startTransition(async () => {
      try {
        // Limpa o valor do MAC antes de enviar para a API
        const response = await listTemporaryAction(filters);
        if (response.success) {
          setMeta(response.meta ?? null);
          setLinks(response.links ?? null);
          setTemporaryModes(response.data ?? []);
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

  // Exclusão de registro
  const handleDelete = (item: OperationModeTemporary) => {
    showConfirmation(
      'Confirmar Exclusão',
      ['Você tem certeza que deseja excluir este item?'],
      async () => {
        try {
          const response = await DeleteTemporaryAction(item.id, true);
          if (response.success) {
            showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);

            setFilters((prev) => ({
              ...prev,
              page: 1,
            }));
          } else {
            showError('Erro', [`${response.error || 'Não foi possível excluir o item'}`]);
          }
        } catch (error) {
          console.error('Erro ao excluir item:', error);
          showError('Erro', ['Não foi possível excluir o item']);
        }
      },
    );
  };

  // Defina as colunas para o DataTable
  const columns: Column<OperationModeTemporary>[] = [
    {
      key: 'date_turn_on',
      header: 'Período de funcionamento do modo temporário',
      render: (item) => {
        const start_date = format(new Date(item?.date_turn_on), 'dd/MM/yyyy');
        const end_date = format(new Date(item?.date_turn_off), 'dd/MM/yyyy');
        return `${start_date} ${item.time_turn_on} até ${end_date} ${item.time_turn_off}`;
      },
    },
    {
      key: 'description',
      header: 'Descrição',
      width: 'w-[200px]',
      render: (item) => <span className="text-nowrap">{item.description}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      className: 'text-center',
      render: (item) => {
        return (
          <BadgeCase
            value={item?.status}
            cases={{
              0: { label: 'Inativo', variant: 'danger' },
              2: { label: 'Não executado', variant: 'warning' },
              3: { label: 'Executado', variant: 'success' },
            }}
          />
        );
      },
    },
    {
      key: 'functioning_mode',
      header: 'Tipo de operação',
      width: 'w-[100px]',
      className: 'text-center',
      render: (item) => {
        return (
          <div className="flex justify-center">
            <BadgeCase
              value={item?.functioning_mode}
              cases={{
                L: { label: 'Liga', variant: 'secondary' },
                D: { label: 'Desliga', variant: 'secondary' },
                P: { label: 'Dimerização', variant: 'secondary' },
              }}
            />
          </div>
        );
      },
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[150px]',
      render: (item) => (
        <div className="text-right">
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
            <ActionButton
              permission="delete_temporary_operating_modes"
              icon={<FaRegTrashCan className="cursor-pointer w-10 h-12" />}
              className="p-0"
              variant="actionLink"
              onClick={() => handleDelete(item)}
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_STANDARD}
      title="Listagem de Modos de Operação Temporário"
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters breakpoint="md">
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
              className="w-full"
            />
          </div>

          {/* Filtro de Status */}
          {/* 
            Inativo (I): 0
            Executado (N): 3
            Não executado (E):  2
          */}
          <SelectFilter
            value={filters?.status ?? ''}
            onChange={(val) => {
              setFilters((prev) => ({
                ...prev,
                status: val,
                page: 1,
              }));
            }}
            options={[
              { value: '50', label: 'Todos' },
              { value: '0', label: 'Inativo' },
              { value: '2', label: 'Não executado' },
              { value: '3', label: 'Executado' },
            ]}
            defaultValue="50"
          />

          {/* Filtro de Modo de Operação */}
          <div className="text-center">
            <Label className="block text-sm font-medium mb-1 text-nowrap">Modo de Operação</Label>
            <div className="flex gap-4 justify-center">
              {SelectOperationMode.map(({ label, value }) => (
                <Label key={value}>
                  <div className="flex gap-1 items-center">
                    {label}
                    <Checkbox
                      checked={filters?.functioning_mode?.includes(value) || false}
                      onCheckedChange={(checked) => handleCheckboxChange(value, checked as boolean)}
                    />
                  </div>
                </Label>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Data Inicial */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
                Data Inicial
              </label>
              <Input
                id="startDate"
                placeholder="Data Inicial"
                type="date"
                value={filters?.date_turn_on}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_turn_on: e.target.value,
                    page: 1,
                  }));
                }}
                className="w-[150px]"
              />
            </div>

            {/* Data Final */}
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
                Data Final
              </label>
              <Input
                id="endDate"
                placeholder="Data Final"
                type="date"
                value={filters?.date_turn_off}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_turn_off: e.target.value,
                    page: 1,
                  }));
                }}
                className="w-[150px]"
              />
            </div>
          </div>
        </CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<OperationModeTemporary>
          columns={columns}
          data={temporaryModes}
          loading={isPending}
          noDataMessage="Nenhum Modos de Operação Temporário encontrado."
        />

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
