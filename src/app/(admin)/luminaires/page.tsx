// app/(admin)/luminaires/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getLuminairesAction } from '~/app/actions/luminaires'; // Certifique-se de que listStatuses está definido
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Luminaire } from '~/interfaces/luminaires';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

export default function LuminairesPage() {
  const [model, setModel] = useState('');
  const [status, setStatus] = useState('');
  const { showError } = useMessageDialog();
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [luminaires, setLuminaires] = useState<Luminaire[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  // Carrega a lista de luminárias
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getLuminairesAction({
          model,
          status,
          page,
          per_page: perPage,
        });

        if (response.success) {
          setLuminaires(response.data?.data ?? []);
          setMeta(response.data?.meta ?? null);
          setLinks(response.data?.links ?? null);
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
  }, [model, status, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<Luminaire>[] = [
    {
      key: 'modelo',
      header: 'Modelo',
      width: 'w-[200px]',
      render: (luminaire) => luminaire.model,
    },
    {
      key: 'potencia',
      header: 'Potência',
      width: 'w-[200px]',
      render: (luminaire) => `${luminaire.potency}W`,
    },
    {
      key: 'cor',
      header: 'Cor',
      width: 'w-[200px]',
      render: (luminaire) => (
        <div
          className="w-6 h-6 rounded-full"
          style={{ backgroundColor: luminaire.representative_color }}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (luminaire) => {
        const label = getStatusLabel(luminaire.status);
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
      render: (luminaire) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <ShowButton
              href={ROUTES.LUMINAIRES_SHOW(luminaire.id)}
              permission="view_lighting_model"
            />
            <EditButton
              href={ROUTES.LUMINAIRES_EDIT(luminaire.id)}
              permission="edit_lighting_model"
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="mx-8 mt-4 flex flex-col flex-1 min-h-0">
      {/* Header e botão Criar */}
      <div className="flex items-center justify-between mb-4 bg-white p-2">
        <h1 className="font-bold text-lg">Listagem de Luminárias</h1>
        <CreateButton
          name="Nova Luminária"
          href={ROUTES.LUMINAIRES_NEW}
          permission="create_lighting_model" // Ajuste a permissão de acordo com sua lógica
        />
      </div>

      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="flex flex-col p-4 max-h-[calc(100vh-200px)] overflow-hidden">
        {/* Filtros */}
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchModel">
              Pesquisar
            </label>
            <Input
              id="searchModel"
              placeholder="Pesquisar Modelo"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setPage(1); // Resetar para a página 1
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
        </div>

        {/* Espaço rolável da tabela */}
        <div className="flex-1 overflow-auto">
          <DataTable<Luminaire>
            columns={columns}
            data={luminaires}
            loading={isPending}
            noDataMessage="Nenhuma luminária encontrada."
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
  );
}
