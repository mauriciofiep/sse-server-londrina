// app/(admin)/operation-modes-standard/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { LinkButton, LinkAction } from '@/components/actions';
import { listAction as getOperationModesAction } from '~/app/actions/operation-modes-standard';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { OperationMode } from '~/interfaces/operation-modes';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { DataTable, Column } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { CardFilters } from '~/components/layout/card-filters';
import { BadgeCase } from '~/components/badge';

export default function OperationModesPage() {
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');
  const { showError } = useMessageDialog();
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [operation_modes_standard, setOperationModes] = useState<OperationMode[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  // Carrega a lista de modo de operação padrãos
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getOperationModesAction({
          description,
          status,
          page,
          per_page: perPage,
        });

        if (response.success) {
          setOperationModes(response.data ?? []);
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
  }, [description, status, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<OperationMode>[] = [
    {
      key: 'description',
      header: 'Descrição',
      render: (operation_mode_standard) => operation_mode_standard.description,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[120px]',
      className: 'text-center',
      render: (operation_mode_standard) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={operation_mode_standard.status}
            cases={{
              1: { label: 'Ativo', variant: 'primary' },
              0: { label: 'Inativo', variant: 'danger' },
            }}
          />
        </div>
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      render: (operation_mode_standard) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode_standard.id)}
              permission="view_standard_operating_modes"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.OPERATION_MODES_STANDARD_EDIT(operation_mode_standard.id)}
              permission="edit_standard_operating_modes"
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
      routeKey={ROUTES.OPERATION_MODES_STANDARD}
      title="Listagem de Modos de Operação Padrão"
      buttons={
        <LinkButton
          label="Novo Modo de Operação Padrão"
          href={ROUTES.OPERATION_MODES_STANDARD_NEW}
          permission="create_standard_operating_modes"
          icon={<CirclePlus />}
        />
      }
    >
      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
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

          {/* Status */}
          <SelectFilter
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </CardFilters>

        {/* Área rolável da tabela */}
        <div className="flex-1 overflow-auto">
          <DataTable<OperationMode>
            columns={columns}
            data={operation_modes_standard}
            loading={isPending}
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
    </PageLayout>
  );
}
