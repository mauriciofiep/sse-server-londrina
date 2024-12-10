// app/(admin)/profiles/page.tsx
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
import { getProfilesAction } from '~/app/actions/profiles';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Profile } from '~/interfaces/profiles';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { deleteAllCookies } from '~/misc/cookies';

export default function ProfilesPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      startTransition(async () => {
        try {
          if (status === '2') {
            setStatus('');
          }

          const response = await getProfilesAction({ name, status, page, per_page: perPage });

          if (response.success) {
            setProfiles(response.data?.data ?? []);
            setMeta(response.data?.meta ?? null);
            setLinks(response.data?.links ?? null);
          } else {
            if (response.statusCode === 401) {
              // limpar todos os cookies
              deleteAllCookies();

              // Redirecionar para a página de login
              router.push(ROUTES.LOGIN);
            }
            setErrorMessage(response.error ?? '');
          }
        } catch (error) {
          console.error(error);
        }
      });
    };

    fetchData();
  }, [name, status, page, perPage, router]);

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Perfis</h1>
        <Button className="w-32">
          <Link href={ROUTES.PROFILES_NEW} className="inline-flex items-center gap-2">
            <CirclePlus color="white" />
            <span>Novo Perfil</span>
          </Link>
        </Button>
      </div>

      {/* Campos de pesquisa */}
      <Card className="mt-4 p-4">
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchName">
              Pesquisar
            </label>
            <div className="relative">
              <Input
                id="searchName"
                placeholder="Pesquisar Nome do Perfil"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
              {/* Pode colocar ícone de busca se quiser */}
            </div>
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
                <TableHead className="w-[200px] font-semibold">Nome do Perfil</TableHead>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold text-right">Operações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((profile) => (
                <TableRow key={profile.id}>
                  <TableCell className="font-medium">{profile.name}</TableCell>
                  <TableCell>
                    {getStatusLabel(profile.status) === 'Ativo' ? (
                      <span className="text-green-600 font-semibold">Ativo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inativo</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center space-x-2">
                      <Link href={ROUTES.PROFILES_SHOW(profile.id)}>
                        <Eye
                          className="cursor-pointer text-gray-600 hover:text-gray-800"
                          name="Visualizar"
                        />
                      </Link>
                      <Link href={ROUTES.PROFILES_EDIT(profile.id)}>
                        <Pencil
                          className="cursor-pointer text-gray-600 hover:text-gray-800"
                          name="Editar"
                        />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!errorMessage && !isPending && profiles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-gray-500">
                    Nenhum perfil encontrado.
                  </TableCell>
                </TableRow>
              )}
              {isPending && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    Carregando...
                  </TableCell>
                </TableRow>
              )}
              {errorMessage && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-red-500">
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
