// app/(admin)/profiles/page.tsx

'use client';

import { LinkAction, LinkButton } from '@/components/actions';
import { Card, Input } from '@/components/ui';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import { CardFilters } from '~/components/layout/card-filters';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { STATUS_BADGE_CASES } from '~/constants/status';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { Profile } from '~/interfaces/profiles';

export default function ProfilesPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [perPage, setPerPage] = useState<number>(config.pagination.perPage as number);
  const [page, setPage] = useState(1);
  const { showError } = useMessageDialog();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  // Carrega a lista de perfis
  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getProfilesAction({
          name,
          status,
          page,
          per_page: perPage,
        });

        if (response.success) {
          setProfiles(response.data ?? []);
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
  }, [name, status, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<Profile>[] = [
    {
      key: 'nome',
      header: 'Nome do Perfil',
      render: (profile) => profile.name,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[120px]',
      className: 'text-center',
      render: (profile) => (
        <div className="flex items-center justify-center">
          <BadgeCase value={profile.status} cases={STATUS_BADGE_CASES} />
        </div>
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      render: (profile) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.PROFILES_SHOW(profile.id)}
              permission="view_profile"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.PROFILES_EDIT(profile.id)}
              permission="edit_profile"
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
      routeKey={ROUTES.PROFILES}
      title="Listagem de Perfis"
      buttons={
        <LinkButton
          label="Novo Perfil"
          href={ROUTES.PROFILES_NEW}
          permission="create_profile"
          icon={<CirclePlus />}
        />
      }
    >
      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters breakpoint="lg">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchName">
              Pesquisar Nome do Perfil
            </label>
            <Input
              id="searchName"
              placeholder="Pesquisar Nome do Perfil"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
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
        <DataTable<Profile>
          columns={columns}
          data={profiles}
          loading={isPending}
          noDataMessage="Nenhum perfil encontrado."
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
