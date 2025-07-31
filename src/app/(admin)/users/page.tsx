// app/(admin)/users/page.tsx

'use client';

import { Card, Input } from '@/components/ui';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { listAction as getUsersAction } from '~/app/actions/users';
import { LinkAction, LinkButton } from '~/components/actions';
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
import { User } from '~/interfaces/users';
import { convertFilterValue } from '~/misc/parsers';

export default function UsersPage() {
  const [name, setNameEmail] = useState('');
  const [status, setStatus] = useState('');
  const [email, setEmail] = useState('');
  const [profile_id, setProfileId] = useState('');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const { showError } = useMessageDialog();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function loadProfiles() {
      const response = await getProfilesAction({
        per_page: config.pagination.perPage as number,
        page: 1,
      });
      if (response.success && response.data) {
        setProfiles(response.data);
      } else {
        showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        return;
      }
    }

    loadProfiles();
  }, [showError]);

  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getUsersAction({
          name,
          status,
          email,
          profile_id,
          page,
          per_page: perPage,
        });

        if (response.success) {
          setUsers(response.data ?? []);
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
  }, [name, status, email, profile_id, perPage, page, showError]);

  const columns: Column<User>[] = [
    {
      key: 'nome',
      header: 'Nome do Usuário',
      render: (user) => user.name,
    },
    {
      key: 'email',
      header: 'Email',
      render: (user) => user.email,
    },
    {
      key: 'perfil',
      header: 'Perfil',
      render: (user) => user.profile,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[120px]',
      className: 'text-center',
      render: (user) => (
        <div className="flex items-center justify-center">
          <BadgeCase value={user.status} cases={STATUS_BADGE_CASES} />
        </div>
      ),
    },
    {
      key: 'operacoes',
      header: 'Operações',
      width: 'w-[90px]',
      render: (user) => (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.USERS_SHOW(user.id)}
              permission="view_user"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.USERS_EDIT(user.id)}
              permission="edit_user"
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
      routeKey={ROUTES.USERS}
      title="Listagem de Usuários"
      buttons={
        <LinkButton
          label="Novo Usuário"
          href={ROUTES.USERS_NEW}
          permission="create_user"
          icon={<CirclePlus />}
        />
      }
    >
      <Card className="component-card">
        {/* Filtros */}
        <CardFilters>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="searchName">
              Pesquisar Nome
            </label>
            <Input
              id="searchName"
              placeholder="Pesquisar Nome"
              value={name}
              onChange={(e) => {
                setNameEmail(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="searchEmail">
              Pesquisar Email
            </label>
            <Input
              id="searchEmail"
              placeholder="Pesquisar Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Filtro de Perfil */}
          <SelectFilter
            label="Perfis"
            value={profile_id}
            onChange={(val) => {
              setProfileId(convertFilterValue(val));
              setPage(1);
            }}
            options={[
              { value: '0', label: 'Todos' },
              ...profiles.map((p) => ({ value: p.id.toString(), label: p.name })),
            ]}
            defaultValue="0"
          />

          {/* Filtro de Status */}
          <SelectFilter
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </CardFilters>

        {/* Área rolável da tabela */}
        <DataTable<User>
          columns={columns}
          data={users}
          loading={isPending}
          noDataMessage="Nenhum usuário encontrado."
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
