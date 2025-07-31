'use client';

import { ActionButton, LinkAction } from '@/components/actions';
import { Card, Checkbox, Input } from '@/components/ui';
import { Label } from '@radix-ui/react-dropdown-menu';
import { format } from 'date-fns';
import { Eye, Pencil } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { FaRegTrashCan } from 'react-icons/fa6';
import {
  DeleteTemporaryAction,
  listTemporaryAction,
} from '~/app/actions/operation-modes-temporary';
import { Column, DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { BadgeCase } from '~/components/badge';
import PageLayout from '~/components/layout/PageLayout';
import { CardFilters } from '~/components/layout/card-filters';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import {
  OperationModeOption,
  OperationModeTemporary,
  TemporaryFiltersProps,
} from '~/interfaces/operation-mode-temporary';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';

export default function ModulesPage() {
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const [filters, setFilters] = useState<TemporaryFiltersProps>({
    per_page: config.pagination.perPage as number,
  });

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
      className: 'w-[400px]',
      render: (item) => {
        const start_date = item.date_start ? format(new Date(item.date_start), 'dd/MM/yyyy') : '';
        const end_date = item.date_end ? format(new Date(item.date_end), 'dd/MM/yyyy') : '';
        return `${start_date} ${item.time_start} até ${end_date} ${item.time_end}`;
      },
    },
    {
      key: 'description',
      header: 'Descrição',
      render: (item) => <span className="text-nowrap">{item.description}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[130px]',
      className: 'text-center',
      render: (item) => {
        return (
          <div className="flex justify-center">
            <BadgeCase
              value={item?.status}
              cases={{
                2: { label: 'Não executado', variant: 'warning' },
                3: { label: 'Executado', variant: 'success' },
              }}
            />
          </div>
        );
      },
    },
    {
      key: 'functioning_mode',
      header: 'Tipo de operação',
      width: 'w-[130px]',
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
      className: 'text-center',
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
                value={filters?.date_start}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_start: e.target.value,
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
                value={filters?.date_end}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_end: e.target.value,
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
