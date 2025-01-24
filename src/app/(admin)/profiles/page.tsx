// app/(admin)/profiles/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Profile } from '~/interfaces/profiles';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { useRouter } from 'next/navigation';
import { useProfile } from '~/contexts/ProfileContext';
import { hasPermission } from '~/misc/permissions';
import { ROUTE_DEFINITIONS } from '~/configs/routesDefinitions';

export default function ProfilesPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const { showError } = useMessageDialog();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);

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
          setProfiles(response.data?.data ?? []);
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
  }, [name, status, perPage, page, showError]);

  const router = useRouter();
  const profile = useProfile();

  useEffect(() => {
    if (profile) {
      const routeDef = ROUTE_DEFINITIONS[ROUTES.PROFILES];
      const permission = routeDef?.permission;

      if (permission) {
        if (!hasPermission(profile, permission)) {
          router.push(ROUTES.UNAUTHORIZED);
        }
      }
      setIsCheckingPermission(false);
    }
  }, [profile, router]);

  // Exibe um indicador de carregamento enquanto verifica permissões
  if (isCheckingPermission) {
    return <div>Verificando permissão...</div>;
  }

  // Defina as colunas para o DataTable
  const columns: Column<Profile>[] = [
    {
      key: 'nome',
      header: 'Nome do Perfil',
      width: 'w-[200px]',
      render: (profile) => profile.name,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (profile) => {
        const label = getStatusLabel(profile.status);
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
      render: (profile) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <ShowButton
              href={ROUTES.PROFILES_SHOW(profile.id)}
              permission="view_profile" // Ajuste a permissão de acordo com sua lógica
            />
            <EditButton
              href={ROUTES.PROFILES_EDIT(profile.id)}
              permission="edit_profile" // Ajuste a permissão de acordo com sua lógica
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
        <h1 className="font-bold text-lg">Listagem de Perfis</h1>
        <CreateButton
          name="Novo Perfil"
          href={ROUTES.PROFILES_NEW}
          permission="create_profile" // Ajuste a permissão de acordo com sua lógica
        />
      </div>

      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="flex flex-col p-4 max-h-[calc(100vh-200px)] overflow-hidden">
        {/* Filtros */}
        <div className="flex flex-row space-x-4 mb-4">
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

        {/* Área rolável da tabela */}
        <div className="flex-1 overflow-auto">
          <DataTable<Profile>
            columns={columns}
            data={profiles}
            loading={isPending}
            noDataMessage="Nenhum perfil encontrado."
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
