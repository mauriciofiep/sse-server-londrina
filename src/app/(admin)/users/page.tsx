// app/(admin)/users/page.tsx
'use client';

import { useEffect, useState, useTransition } from 'react';
import {
  Input,
  Card,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
  SelectLabel,
  SelectGroup,
} from '@/components/ui';
import { Pagination } from '@/components/pagination';
import { CirclePlus, Eye, Pencil } from 'lucide-react';
import Link from 'next/link';
import { getUsersAction } from '~/app/actions/users';
import { getProfilesAction } from '~/app/actions/profiles';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { User } from '~/interfaces/users';
import { Profile } from '~/interfaces/profiles';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { deleteAllCookies } from '~/misc/cookies';

export default function UsersPage() {
  const [name, setNameEmail] = useState('');
  const [status, setStatus] = useState('');
  const [email, setEmail] = useState('');
  const [profile_id, setProfileId] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Carregar perfis para o select
  useEffect(() => {
    async function loadProfiles() {
      const response = await getProfilesAction({ per_page: 100, page: 1 }); // Ajuste se necessário
      if (response.success && response.data) {
        // response.data.data é a lista de perfis
        setProfiles(response.data.data!);
      } else {
        if (response.statusCode === 401) {
          // limpar todos os cookies
          deleteAllCookies();

          // Redirecionar para a página de login
          router.push(ROUTES.LOGIN);
        }

        console.error(response.statusCode);
      }
    }

    loadProfiles();
  }, [router]);

  useEffect(() => {
    const fetchData = async () => {
      startTransition(async () => {
        try {
          if (status === '2') {
            setStatus('');
          }

          if (profile_id === '0') {
            setProfileId('');
          }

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
            setErrorMessage(response.error ?? '');
          }
        } catch (error) {
          console.error(error);
        }
      });
    };

    fetchData();
  }, [name, status, email, profile_id, perPage, page]);

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Perfis</h1>
        <Button className="w-32">
          <Link href={ROUTES.USERS_NEW} className="inline-flex items-center gap-2">
            <CirclePlus color="white" />
            <span>Novo Usuário</span>
          </Link>
        </Button>
      </div>

      {/* Campos de pesquisa */}
      <Card className="mt-4 p-4">
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchName">
              Pesquisar Nome
            </label>
            <div className="relative">
              <Input
                id="searchName"
                placeholder="Pesquisar Nome"
                value={name}
                onChange={(e) => {
                  setNameEmail(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchEmail">
              Pesquisar Email
            </label>
            <div className="relative">
              <Input
                id="searchEmail"
                placeholder="Pesquisar Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          {/* select de lista de perfis para filtrar os usuários */}
          <div className="w-48">
            <label className="block text-sm font-medium mb-1" htmlFor="selectProfile">
              Perfil
            </label>
            <Select
              onValueChange={(val) => {
                const selectedId = val;
                setProfileId(selectedId);
                setPage(1);
              }}
              value={profile_id === '0' ? '' : profile_id.toString()}
            >
              <SelectTrigger id="selectProfile">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Perfis</SelectLabel>
                  <SelectItem value="0">Todos</SelectItem>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="w-48">
            <label className="block text-sm font-medium mb-1" htmlFor="statusSelect">
              Status
            </label>
            <Select
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
              value={status}
            >
              <SelectTrigger id="statusSelect">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Status</SelectLabel>
                  <SelectItem value="2">Todos</SelectItem>
                  <SelectItem value="1">Ativo</SelectItem>
                  <SelectItem value="0">Inativo</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] font-semibold">Nome do Usuário</TableHead>
                <TableHead className="w-[200px] font-semibold">Email</TableHead>
                <TableHead className="w-[100px] font-semibold">Perfil</TableHead>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold text-right">Operações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.profile}</TableCell>
                  <TableCell>
                    {getStatusLabel(user.status) === 'Ativo' ? (
                      <span className="text-green-600 font-semibold">Ativo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inativo</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center space-x-2">
                      <Link href={ROUTES.USERS_SHOW(user.id)}>
                        <Eye
                          className="cursor-pointer text-gray-600 hover:text-gray-800"
                          name="Visualizar"
                        />
                      </Link>
                      <Link href={ROUTES.USERS_EDIT(user.id)}>
                        <Pencil
                          className="cursor-pointer text-gray-600 hover:text-gray-800"
                          name="Editar"
                        />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!errorMessage && !isPending && users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
              {isPending && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    Carregando...
                  </TableCell>
                </TableRow>
              )}
              {errorMessage && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-red-500">
                    {errorMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginação */}
        {meta && links && (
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
        )}
      </Card>
    </div>
  );
}
