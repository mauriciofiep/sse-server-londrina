// app/(admin)/modules/EditModuleForm.tsx

'use client';

import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  Button,
  Card,
  Form,
  FormItem,
  FormField,
  FormControl,
  FormMessage,
  LoadingSpinner,
  Label,
  Input,
  Separator,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateComponentAction } from '~/app/actions/modules';
import { updateSchema } from '~/validations/modules';
import { EditModuleFormProps } from '~/interfaces/modules';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { StatusToggleField } from '../../../../components/form/StatusToggleField';
import { InputMACField } from '../../../../components/form/InputMACField';
import { getStatusLabel } from '~/misc/status-label';
import { formatDate } from '~/misc/format-date';
import { DataTable, Column } from '~/components/DataTable';

type FormValues = z.infer<typeof updateSchema>;

export function EditModuleForm({ module, read_only = false }: EditModuleFormProps) {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      ...module,
      status: module.status === 1 ? 1 : 0,
    },
  });

  async function onSubmit(values: FormValues) {
    if (read_only) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateComponentAction(module.id, {
        mac: values.mac,
        status: values.status,
      });

      const msg: string[] = [];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Atualizados com sucesso!');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.MODULES);
    });
  }

  // Ordena os pontos por installation_date descendente
  const sortedPoints = useMemo(() => {
    const points = module.public_lighting_points ?? [];

    return [...points].sort((a, b) => {
      const dateA = a.pivot.installation_date ? Date.parse(a.pivot.installation_date) : 0;
      const dateB = b.pivot.installation_date ? Date.parse(b.pivot.installation_date) : 0;

      return dateB - dateA; // Ordem descendente: mais recente primeiro
    });
  }, [module.public_lighting_points]);

  // Definição das colunas para o DataTable de Histórico
  const columns: Column<(typeof sortedPoints)[0]>[] = [
    {
      key: 'installation_date',
      header: 'Data de Instalação',
      width: 'w-[200px]',
      render: (point) =>
        point.pivot.installation_date
          ? formatDate(point.pivot.installation_date)
          : 'Data não disponível',
    },
    {
      key: 'tag',
      header: 'Ponto IP Vinculado',
      width: 'w-[200px]',
      render: (point) => point.tag ?? '',
    },
    {
      key: 'localizacao',
      header: 'Localização',
      width: 'w-[200px]',
      render: (point) =>
        `${point.public_place ?? ''} - ${point.number ?? ''} - ${point.neighborhood ?? ''}`,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[100px]',
      render: (point) => {
        const label = getStatusLabel(point.pivot.status);
        return label === 'Ativo' ? (
          <span className="text-green-600 font-semibold">Ativo</span>
        ) : (
          <span className="text-red-600 font-semibold">Inativo</span>
        );
      },
    },
  ];

  return (
    <Card className="p-4 flex flex-col h-full min-h-0">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          {/* Formulário de Edição */}
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="mac"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="mac">MAC*</Label>
                  <FormControl>
                    <InputMACField
                      value={field.value}
                      onChange={field.onChange}
                      disabled={read_only || isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status - Ativo/Inativo */}
            <StatusToggleField
              control={form.control}
              name="status"
              readOnly={read_only}
              isPending={isPending}
            />
          </div>

          {/* Dados da Rede (apenas se existir) */}
          {module.network_name && (
            <>
              <Separator className="my-4 bg-green-600" />
              <Label className="text-lg" htmlFor="network_name">
                Dados da Rede
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="network_name">Nome da Rede (Network Name)</Label>
                  <Input
                    value={module.network_name}
                    id="network_name"
                    type="text"
                    disabled
                    className="input mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="pain_id">Pan ID</Label>
                  <Input
                    value={module.pain_id}
                    id="pain_id"
                    type="text"
                    disabled
                    className="input mt-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="mt-4">
                  <Label htmlFor="device_global_ipv6">IPv6 do Dispositivo Global</Label>
                  <Input
                    value={module.device_global_ipv6}
                    id="device_global_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  />
                </div>
                <div className="mt-4">
                  <Label htmlFor="border_houter_ipv6">IPv6 do Gateway</Label>
                  <Input
                    value={module.border_houter_ipv6}
                    id="border_houter_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="mt-4">
                  <Label htmlFor="primary_parent_ipv6">IPv6 do Parente Primário</Label>
                  <Input
                    value={module.primary_parent_ipv6}
                    id="primary_parent_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  />
                </div>
              </div>
            </>
          )}

          {/* Histórico de Locais de Instalação */}
          {sortedPoints.length > 0 && (
            <>
              <Separator className="my-4 bg-green-600" />
              <Label className="text-lg" htmlFor="installation_history">
                Histórico de Locais de Instalação
              </Label>
              <div className="flex-1 overflow-auto mt-4">
                <DataTable<(typeof sortedPoints)[0]>
                  columns={columns}
                  data={sortedPoints}
                  loading={isPending}
                  noDataMessage="Nenhum histórico encontrado."
                  maxHeight="220px" // Define a altura máxima para a tabela de histórico
                />
              </div>
            </>
          )}

          {/* Botões de Ação */}
          {read_only ? (
            <div className="flex justify-end space-x-4 mt-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.MODULES_EDIT(module.id))}
                disabled={isPending}
              >
                Editar
              </Button>
              <Button
                className="bg-green-600 text-white"
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.MODULES)}
                disabled={isPending}
              >
                Voltar
              </Button>
            </div>
          ) : (
            <div className="flex justify-end space-x-4 mt-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.MODULES)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                Salvar
              </Button>
            </div>
          )}

          {isPending && <LoadingSpinner className="mx-auto mt-4" />}
        </form>
      </Form>
    </Card>
  );
}
