// app/(admin)/luminaires/page.tsx

'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { LinkAction, LinkButton } from '@/components/actions';
import { listAction as getLuminairesAction } from '~/app/actions/luminaires';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Luminaire } from '~/interfaces/luminaires';
import { ROUTES } from '~/configs/routes';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { CardFilters } from '~/components/layout/card-filters';
import PageLayout from '~/components/layout/PageLayout';
import { BadgeCase } from '~/components/badge';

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
          setLuminaires(response.data ?? []);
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
  }, [model, status, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns = useMemo(
    (): Column<Luminaire>[] => [
      {
        key: 'modelo',
        header: 'Modelo',
        render: (luminaire) => luminaire.model,
      },
      {
        key: 'potencia',
        header: 'Potência',
        width: 'w-[90px]',
        className: 'text-center',
        render: (luminaire) => (
          <div className="flex items-center justify-center">{`${luminaire.potency}W`}</div>
        ),
      },
      {
        key: 'cor',
        header: 'Cor',
        width: 'w-[90px]',
        className: 'text-center',
        render: (luminaire) => (
          <div className="flex items-center justify-center">
            <div
              className="w-6 h-6 rounded-full"
              style={{ backgroundColor: luminaire.representative_color }}
            />
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        width: 'w-[120px]',
        className: 'text-center',
        render: (luminaire) => (
          <div className="flex items-center justify-center">
            <BadgeCase
              value={luminaire.status}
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
        render: (luminaire) => (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <LinkAction
                href={ROUTES.LUMINAIRES_SHOW(luminaire.id)}
                permission="view_lighting_model"
                icon={<Eye className="cursor-pointer" />}
              />
              <LinkAction
                href={ROUTES.LUMINAIRES_EDIT(luminaire.id)}
                permission="edit_lighting_model"
                icon={<Pencil className="cursor-pointer" />}
              />
            </div>
          </div>
        ),
        className: 'text-center',
      },
    ],
    [],
  );

  return (
    <PageLayout
      routeKey={ROUTES.LUMINAIRES}
      title="Listagem de Luminárias"
      buttons={
        <LinkButton
          label="Nova Luminária"
          href={ROUTES.LUMINAIRES_NEW}
          permission="create_component"
          icon={<CirclePlus />}
        />
      }
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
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

        {/* Espaço rolável da tabela */}
        <DataTable<Luminaire>
          columns={columns}
          data={luminaires}
          loading={isPending}
          noDataMessage="Nenhuma luminária encontrada."
        />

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
