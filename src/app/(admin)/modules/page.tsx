// app/(admin)/modules/page.tsx

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Input, Card, Button } from '@/components/ui';
import { SelectFilter } from '~/components/SelectFilter';
import { Pagination } from '~/components/Pagination';
import { LinkButton, LinkAction } from '@/components/actions';
import { listAction as getModulesAction } from '~/app/actions/modules';
import { PaginationMeta, PaginationLinks } from '~/interfaces/pagination';
import { Module } from '~/interfaces/modules';
import { ROUTES } from '~/configs/routes';
import { getStatusLabel } from '~/misc/status-label';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { CirclePlus, DownloadCloudIcon, Eye, Pencil } from 'lucide-react';
import { Authorize } from '~/components/Authorize';
import { DataTable, Column } from '~/components/DataTable';
import { AuthorizeRoute } from '~/components/AuthorizeRoute';
import PageHeader from '~/components/PageHeader';
import { cleanMacAddress, formatMacAddress } from '~/misc/format';
import { CardFilters } from '~/components/layout/card-filters';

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

  // Carrega a lista de módulos
  useEffect(() => {
    startTransition(async () => {
      try {
        // Limpa o valor do MAC antes de enviar para a API
        const cleanedMac = cleanMacAddress(mac);

        const response = await getModulesAction({
          mac: cleanedMac,
          tag,
          address,
          linked,
          status,
          page,
          per_page: perPage,
        });

        if (response.success) {
          setModules(response.data ?? []);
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
  }, [mac, tag, address, linked, status, perPage, page, showError]);

  // Defina as colunas para o DataTable
  const columns: Column<Module>[] = [
    {
      key: 'mac',
      header: 'MAC',
      width: 'w-[200px]',
      render: (module) => formatMacAddress(module.mac),
    },
    {
      key: 'localizacao',
      header: 'Localização',
      width: 'w-[200px]',
      render: (module) => {
        const lastPublicLightingPoint = module.public_lighting_points.at(-1);
        if (lastPublicLightingPoint && lastPublicLightingPoint.pivot.status === 1) {
          const publicPlace = lastPublicLightingPoint.public_place ?? '';
          const number = lastPublicLightingPoint.number ?? '';
          const neighborhood = lastPublicLightingPoint.neighborhood ?? '';
          return `${publicPlace} - ${number} - ${neighborhood}`;
        }
        return '';
      },
    },
    {
      key: 'pontoIP',
      header: 'Ponto IP Vinculado',
      width: 'w-[200px]',
      render: (module) => {
        const lastPublicLightingPoint = module.public_lighting_points.at(-1);
        if (lastPublicLightingPoint && lastPublicLightingPoint.pivot.status === 1) {
          return lastPublicLightingPoint.tag ?? '';
        }
        return '';
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (module) => {
        const label = getStatusLabel(module.status);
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
      render: (module) => (
        <div className="text-right">
          <div className="inline-flex items-center space-x-2">
            <LinkAction
              href={ROUTES.MODULES_SHOW(module.id)}
              permission="view_management_module"
              icon={<Eye className="cursor-pointer" />}
            />
            <LinkAction
              href={ROUTES.MODULES_EDIT(module.id)}
              permission="edit_management_module"
              icon={<Pencil className="cursor-pointer" />}
            />
          </div>
        </div>
      ),
      className: 'text-right',
    },
  ];

  // Função para download de Excel
  const handleDownload = async () => {
    try {
      const response = await fetch('/api/export', {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      });

      if (!response.ok) {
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
    <AuthorizeRoute routeKey={ROUTES.MODULES}>
      <div className="mx-4 flex flex-col flex-1 min-h-0">
        <PageHeader
          title={'Listagem de Módulos de Telegestão'}
          buttons={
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
              <LinkButton
                label="Novo Módulo"
                href={ROUTES.MODULES_NEW}
                permission="create_management_module"
                icon={<CirclePlus />}
              />
            </div>
          }
        />

        {/* Card que envolve filtros, tabela e paginação */}
        <Card className="flex flex-col p-4 max-h-[calc(100vh-150px)] overflow-hidden">
          {/* Filtros */}
          <CardFilters>
            <div className="flex-2">
              <label className="block text-sm font-medium mb-1" htmlFor="searchMac">
                Pesquisar Código do Gateway
              </label>
              <Input
                id="searchMac"
                placeholder="Pesquisar MAC"
                value={mac}
                onChange={(e) => {
                  setMac(e.target.value);
                  setPage(1); // Resetar para a página 1
                }}
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium mb-1" htmlFor="searchAddress">
                Pesquisar Endereço
              </label>
              <Input
                id="searchAddress"
                placeholder="Pesquisar Endereço"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setPage(1); // Resetar para a página 1
                }}
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium mb-1" htmlFor="searchTag">
                Pesquisar Ponto IP
              </label>
              <Input
                id="searchTag"
                placeholder="Pesquisar IP"
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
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
          </CardFilters>

          {/* Área rolável da tabela */}
          <div className="flex-1 overflow-auto">
            <DataTable<Module>
              columns={columns}
              data={modules}
              loading={isPending}
              noDataMessage="Nenhum módulo encontrado."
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
    </AuthorizeRoute>
  );
}
