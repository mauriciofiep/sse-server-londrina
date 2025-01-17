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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateComponentAction } from '~/app/actions/modules';
import { updateSchema } from '~/validations/modules';
import { EditModuleFormProps } from '~/interfaces/modules';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { StatusToggleField } from '../form/StatusToggleField';
import { InputMACField } from '../form/InputMACField';
import { getStatusLabel } from '~/misc/status-label';
import { formatDate } from '~/misc/format-date';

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

      const msg = [] as string[];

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

  // Ordena os points por installation_date descendente
  const sortedPoints = useMemo(() => {
    const points = module.public_lighting_points ?? [];

    return [...points].sort((a, b) => {
      const dateA = a.pivot.installation_date ? Date.parse(a.pivot.installation_date) : 0;
      const dateB = b.pivot.installation_date ? Date.parse(b.pivot.installation_date) : 0;

      return dateB - dateA; // Ordem descendente: mais recente primeiro
    });
  }, [module.public_lighting_points]);

  return (
    <Card className="p-4 flex flex-col h-full min-h-0">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="mac"
              render={({ field }) => (
                <FormItem>
                  {/* Label para MAC */}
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

          {module.network_name && (
            <div>
              <Separator className="my-4  bg-green-600" />
              <Label className="text-lg" htmlFor="network_name">
                Dados da Rede
              </Label>
              <div className="grid grid-cols-2 gap-4 ">
                <div>
                  <Label htmlFor="network_name">Nome da Rede (Netword Name)</Label>
                  <Input
                    value={module.network_name}
                    id="network_name"
                    type="text"
                    disabled
                    className="input mt-2"
                  ></Input>
                </div>
                <div>
                  <Label htmlFor="network_name">Pan ID</Label>
                  <Input
                    value={module.pain_id}
                    id="pain_id"
                    type="text"
                    disabled
                    className="input mt-2"
                  ></Input>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="mt-4">
                  <Label htmlFor="network_name">IPv6 do Dispositivo Global</Label>
                  <Input
                    value={module.device_global_ipv6}
                    id="device_global_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  ></Input>
                </div>
                <div className="mt-4">
                  <Label htmlFor="network_name">IPv6 do Gateway</Label>
                  <Input
                    value={module.border_houter_ipv6}
                    id="border_houter_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  ></Input>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="mt-4">
                  <Label htmlFor="network_name">IPv6 do Parente Primário</Label>
                  <Input
                    value={module.primary_parent_ipv6}
                    id="primary_parent_ipv6"
                    type="text"
                    disabled
                    className="input mt-2"
                  ></Input>
                </div>
              </div>
            </div>
          )}

          {sortedPoints.length > 0 && (
            <div>
              <Separator className="my-4  bg-green-600" />
              <Label className="text-lg" htmlFor="network_name">
                Histório de Locais de Instalação
              </Label>
              <div className="max-h-[220px] overflow-auto mt-4">
                <Table>
                  <TableHeader className="sticky top-0 bg-white">
                    <TableRow>
                      <TableHead className="w-[200px] font-semibold">Data de Instalação</TableHead>
                      <TableHead className="w-[200px] font-semibold">Ponto IP Vinculado</TableHead>
                      <TableHead className="w-[200px] font-semibold">Localização</TableHead>
                      <TableHead className="w-[100px] font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedPoints.map((point) => (
                      <TableRow key={point.id}>
                        <TableCell>
                          {point.pivot.installation_date
                            ? formatDate(point.pivot.installation_date)
                            : 'Data não disponível'}
                        </TableCell>
                        <TableCell>{point.tag ?? ''}</TableCell>
                        <TableCell>
                          {(point.public_place ?? '') +
                            ' - ' +
                            (point.number ?? '') +
                            ' - ' +
                            (point.neighborhood ?? '')}
                        </TableCell>
                        <TableCell>
                          {getStatusLabel(point.pivot.status) === 'Ativo' ? (
                            <span className="text-green-600 font-semibold">Ativo</span>
                          ) : (
                            <span className="text-red-600 font-semibold">Inativo</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {!isPending && sortedPoints.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-gray-500">
                          Nenhum histórico encontrado.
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
            </div>
          )}

          {read_only && (
            <div className="flex justify-end space-x-4">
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
          )}
          {!read_only && (
            <div className="flex justify-end space-x-4">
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

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
