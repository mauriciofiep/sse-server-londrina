// app/(admin)/modules/page.tsx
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
  Button,
} from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { CreateButton, ShowButton, EditButton } from '@/components/actions';
import { listAction as getModulesAction } from '~/app/actions/modules';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Module } from '~/interfaces/modules';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DownloadCloudIcon } from 'lucide-react';
import { Authorize } from '~/components/Authorize';

export default function ModulesPage() {
  const [mac, setMac] = useState('');
  const [tag, setTag] = useState('');
  const [address, setAddress] = useState('');
  const [linked, setLinked] = useState('');
  const [status, setStatus] = useState('');
  const { showError } = useMessageDialog();
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [modules, setModules] = useState<Module[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchData = async () => {
      startTransition(async () => {
        try {
          const response = await getModulesAction({
            mac,
            tag,
            address,
            linked,
            status,
            page,
            per_page: perPage,
          });

          if (response.success) {
            setModules(response.data?.data ?? []);
            setMeta(response.data?.meta ?? null);
            setLinks(response.data?.links ?? null);
          } else {
            const msg = [] as string[];

            msg.push(response.error || 'Ocorreu um erro desconhecido.');

            showError('Erro', msg);
            return;
          }
        } catch (error) {
          console.error(error);
        }
      });
    };

    fetchData();
  }, [mac, tag, address, linked, status, perPage, page, showError]);

  const handleDownload = async () => {
    try {
      const response = await fetch('/api/export', {
        method: 'GET',
        headers: {
          // se precisar de Bearer token ou algo assim, inclua aqui
          Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      });

      if (!response.ok) {
        // Lidar com erro
        throw new Error(`Erro ao exportar arquivo: ${response.statusText}`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'modulos.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error(err);
      const msg = [] as string[];

      if (err instanceof Error) {
        msg.push(err.message);
      } else {
        msg.push(String(err));
      }

      showError('Erro', msg);
      return;
    }
  };

  return (
    <div className="mx-8 h-full flex flex-col">
      <div className="flex items-center justify-between p-1 bg-white mt-4">
        <h1 className="font-bold text-lg">Listagem de Modulos</h1>

        <div className="flex items-center space-x-2">
          {/* Botão para download de Excel */}
          <Authorize permission={'export_management_module'}>
            <Button variant="outlineGreen" onClick={handleDownload}>
              {/* Ícone à esquerda */}
              <DownloadCloudIcon />
              Baixar Excel
            </Button>
          </Authorize>
          {/* Botão de criar novo módulo */}
          <CreateButton
            name="Novo Modulo"
            href={ROUTES.MODULES_NEW}
            permission="create_management_module" // Ajuste a permissão de acordo com sua lógica
          />
        </div>
      </div>

      {/* Campos de pesquisa */}
      <Card className="mt-4 p-4">
        <div className="flex flex-row space-x-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchMac">
              Pesquisar Código do Gateway
            </label>
            <div className="relative">
              <Input
                id="searchMac"
                placeholder="Pesquisar MAC"
                value={mac}
                onChange={(e) => {
                  setMac(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchAddress">
              Pesquisar Endereço
            </label>
            <div className="relative">
              <Input
                id="searchAddress"
                placeholder="Pesquisar Endereço"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setPage(1); // resetar para a página 1
                }}
              />
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-1" htmlFor="searchIP">
              Pesquisar Ponto IP
            </label>
            <div className="relative">
              <Input
                id="searchIP"
                placeholder="Pesquisar IP"
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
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

          <SelectFilter
            label="Vinculado a Ponto IP"
            value={linked}
            onChange={(val) => {
              setLinked(val);
              setPage(1);
            }}
            options={[
              { value: '2', label: 'Todos' },
              { value: '1', label: 'Sim' },
              { value: '0', label: 'Não' },
            ]}
          />
        </div>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] font-semibold">MAC</TableHead>
                <TableHead className="w-[200px] font-semibold">Localização</TableHead>
                <TableHead className="w-[200px] font-semibold">Ponto IP Vinculado</TableHead>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="w-[150px] font-semibold text-right">Operações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {modules.map((module) => (
                <TableRow key={module.id}>
                  <TableCell>{module.mac}</TableCell>
                  <TableCell>
                    {module.public_lighting_points.length > 0
                      ? module.public_lighting_points!.at(-1)?.pivot.status == 1
                        ? (module.public_lighting_points!.at(-1)?.public_place ?? '') +
                          ' - ' +
                          (module.public_lighting_points!.at(-1)?.number ?? '') +
                          ' - ' +
                          (module.public_lighting_points!.at(-1)?.neighborhood ?? '')
                        : ''
                      : ''}
                  </TableCell>
                  <TableCell>
                    {module.public_lighting_points.length > 0
                      ? module.public_lighting_points!.at(-1)?.pivot.status == 1
                        ? (module.public_lighting_points!.at(-1)?.tag ?? '')
                        : ''
                      : ''}
                  </TableCell>
                  <TableCell>
                    {getStatusLabel(module.status) === 'Ativo' ? (
                      <span className="text-green-600 font-semibold">Ativo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inativo</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center space-x-2">
                      <ShowButton
                        href={ROUTES.MODULES_SHOW(module.id)}
                        permission="view_management_module"
                      />
                      <EditButton
                        href={ROUTES.MODULES_EDIT(module.id)}
                        permission="edit_management_module"
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!isPending && modules.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    Nenhum modulo encontrada.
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
