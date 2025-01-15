// app/(admin)/luminaires/page.tsx
'use client';

import { useEffect, useState, useTransition } from 'react';
import {
  Input,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getLuminairesAction } from '~/app/actions/luminaires';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Luminaire } from '~/interfaces/luminaires';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';

export default function LuminairesPage() {
  const [model, setModel] = useState('');
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [luminaires, setLuminaires] = useState<Luminaire[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchData = async () => {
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
            setErrorMessage(response.error ?? '');
          }
        } catch (error) {
          console.error(error);
        }
      });
    };

    fetchData();
  }, [model, status, perPage, page]);

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Luminárias</h1>
        <CreateButton
          name="Nova Luminária"
          href={ROUTES.LUMINAIRES_NEW}
          permission="create_luminaire" // Ajuste a permissão de acordo com sua lógica
        />
      </div>

      {/* Campos de pesquisa */}
      <Card className="mt-4 p-4">
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchModel">
              Pesquisar
            </label>
            <div className="relative">
              <Input
                id="searchModel"
                placeholder="Pesquisar Modelo"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          <SelectFilter
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </div>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] font-semibold">Modelo</TableHead>
                <TableHead className="w-[200px] font-semibold">Potência</TableHead>
                <TableHead className="w-[200px] font-semibold">Cor</TableHead>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold text-right">Operações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {luminaires.map((luminaire) => (
                <TableRow key={luminaire.id}>
                  <TableCell>{luminaire.model}</TableCell>
                  <TableCell>{luminaire.potency}W</TableCell>
                  <TableCell>
                    <div
                      className="w-6 h-6 rounded-full"
                      style={{ backgroundColor: luminaire.representative_color }}
                    />
                  </TableCell>
                  <TableCell>
                    {getStatusLabel(luminaire.status) === 'Ativo' ? (
                      <span className="text-green-600 font-semibold">Ativo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inativo</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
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
                  </TableCell>
                </TableRow>
              ))}
              {!errorMessage && !isPending && luminaires.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    Nenhuma luminária encontrada.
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
