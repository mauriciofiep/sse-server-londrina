// app/(admin)/users/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { listAction as getUsersAction } from '~/app/actions/users';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { User } from '~/interfaces/users';
import { Profile } from '~/interfaces/profiles';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { LinkAction, LinkButton } from '~/components/actions';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import { AuthorizeRoute } from '~/components/AuthorizeRoute';
import PageHeader from '~/components/PageHeader';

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

  // Carregar perfis para o select
  useEffect(() => {
    async function loadProfiles() {
      const response = await getProfilesAction({ per_page: 100, page: 1 }); // Ajuste se necessário
      if (response.success && response.data) {
        // response.data.data é a lista de perfis
        setProfiles(response.data.data!);
      } else {
        showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        return;
      }
    }

    loadProfiles();
  }, [showError]);

  // Carrega a lista de usuários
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
          setUsers(response.data?.data ?? []);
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
  }, [name, status, email, profile_id, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<User>[] = [
    {
      key: 'nome',
      header: 'Nome do Usuário',
      width: 'w-[200px]',
      render: (user) => user.name,
    },
    {
      key: 'email',
      header: 'Email',
      width: 'w-[200px]',
      render: (user) => user.email,
    },
    {
      key: 'perfil',
      header: 'Perfil',
      width: 'w-[100px]',
      render: (user) => user.profile, // Assumindo que user.profile contém o nome do perfil
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (user) => {
        const label = getStatusLabel(user.status);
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
      render: (user) => (
        <div className="text-right">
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
      className: 'text-right',
    },
  ];

  return (
    <AuthorizeRoute routeKey={ROUTES.USERS}>
      <div className="mx-4 flex flex-col flex-1 min-h-0">
        <PageHeader
          title={'Listagem de Usuários'}
          buttons={
            <LinkButton
              label="Novo Usuário"
              href={ROUTES.USERS_NEW}
              permission="create_user"
              icon={<CirclePlus />}
            />
          }
        />

        {/* Card que envolve filtros, tabela e paginação */}
        <Card className="flex flex-col p-4 max-h-[calc(100vh-150px)] overflow-hidden">
          {/* Filtros */}
          <div className="flex flex-row space-x-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1" htmlFor="searchName">
                Pesquisar Nome
              </label>
              <Input
                id="searchName"
                placeholder="Pesquisar Nome"
                value={name}
                onChange={(e) => {
                  setNameEmail(e.target.value);
                  setPage(1); // Resetar para a página 1
                }}
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium mb-1" htmlFor="searchEmail">
                Pesquisar Email
              </label>
              <Input
                id="searchEmail"
                placeholder="Pesquisar Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setPage(1); // Resetar para a página 1
                }}
              />
            </div>

            {/* Filtro de Perfil */}
            <SelectFilter
              label="Perfis"
              value={profile_id}
              onChange={(val) => {
                setProfileId(val === '0' ? '' : val);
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
                setPage(1); // Resetar para a página 1
              }}
            />
          </div>

          {/* Área rolável da tabela */}
          <div className="flex-1 overflow-auto">
            <DataTable<User>
              columns={columns}
              data={users}
              loading={isPending}
              noDataMessage="Nenhum usuário encontrado."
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
                  setPage(1); // Resetar para a página 1
                }}
              />
            </div>
          )}
        </Card>
      </div>
    </AuthorizeRoute>
  );
}
