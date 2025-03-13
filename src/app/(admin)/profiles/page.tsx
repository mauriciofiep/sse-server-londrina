// app/(admin)/profiles/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { LinkButton, LinkAction } from '@/components/actions';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Profile } from '~/interfaces/profiles';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { DataTable, Column } from '~/components/DataTable';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
// import { AuthorizeRoute } from '~/components/AuthorizeRoute';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
// import PageHeader from '~/components/PageHeader';
import { CardFilters } from '~/components/layout/card-filters';
import PageLayout from '~/components/layout/PageLayout';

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
            <LinkAction
              href={ROUTES.PROFILES_SHOW(profile.id)}
              permission="view_profile" // Ajuste a permissão de acordo com sua lógica
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.PROFILES_EDIT(profile.id)}
              permission="edit_profile" // Ajuste a permissão de acordo com sua lógica
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-right',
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
          permission="create_profile" // Ajuste a permissão de acordo com sua lógica
          icon={<CirclePlus />}
        />
      }
    >
      {/* Card que envolve filtros, tabela e paginação */}
      <Card className="flex flex-col p-4 max-h-[calc(100vh-150px)] overflow-hidden">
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
    // <AuthorizeRoute routeKey={ROUTES.PROFILES}>
    //   <PageHeader
    //     title={'Listagem de Perfis'}
    //     buttons={
    //       <LinkButton
    //         label="Novo Perfil"
    //         href={ROUTES.PROFILES_NEW}
    //         permission="create_profile" // Ajuste a permissão de acordo com sua lógica
    //         icon={<CirclePlus />}
    //       />
    //     }
    //   />

    //   {/* Card que envolve filtros, tabela e paginação */}
    //   <Card className="flex flex-col p-4 max-h-[calc(100vh-150px)] overflow-hidden">
    //     {/* Filtros */}
    //     <CardFilters breakpoint="lg">
    //       <div className="flex-1">
    //         <label className="block text-sm font-medium mb-1" htmlFor="searchName">
    //           Pesquisar Nome do Perfil
    //         </label>
    //         <Input
    //           id="searchName"
    //           placeholder="Pesquisar Nome do Perfil"
    //           value={name}
    //           onChange={(e) => {
    //             setName(e.target.value);
    //             setPage(1); // Resetar para a página 1
    //           }}
    //         />
    //       </div>

    //       {/* Status */}
    //       <SelectFilter
    //         value={status}
    //         onChange={(val) => {
    //           setStatus(val);
    //           setPage(1);
    //         }}
    //       />
    //     </CardFilters>

    //     {/* Área rolável da tabela */}
    //     <DataTable<Profile>
    //       columns={columns}
    //       data={profiles}
    //       loading={isPending}
    //       noDataMessage="Nenhum perfil encontrado."
    //     />

    //     {/* Paginação sempre visível, fora do scroll */}
    //     {meta && links && (
    //       <div className="mt-4">
    //         <Pagination
    //           meta={meta}
    //           links={links}
    //           perPage={perPage}
    //           onPageChange={(p) => setPage(p)}
    //           onPerPageChange={(pp) => {
    //             setPerPage(pp);
    //             setPage(1);
    //           }}
    //         />
    //       </div>
    //     )}
    //   </Card>
    // </AuthorizeRoute>
  );
}
