'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import {
  Card,
  Form,
  FormItem,
  FormField,
  FormControl,
  FormMessage,
  Label,
  LoadingSpinner,
  Input,
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormActions } from '~/components/form/FormActions';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { StatusToggleField } from '~/components/form/StatusToggleField';
import { Gateway } from '~/interfaces/gateways';
import { InputMACField } from '~/components/form/InputMACField';
import {
  showGatewayHistoryAction,
  StoreGatewayAction,
  updateGatewayAction,
} from '~/app/actions/gateways';
import { Column, DataTable } from '~/components/DataTable';
import { ModulePublicLightingPoint } from '~/interfaces/modules';
import { cleanMacAddress, formatDate, formatMacAddress } from '~/misc/format';
import { BadgeCase } from '~/components/badge';

interface GatewayFormProps {
  gateway?: Gateway;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export const GatewayForm = ({ gateway, schema, readOnly = false }: GatewayFormProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const [history, setHistory] = useState<ModulePublicLightingPoint[]>([]);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: gateway,
  });

  useEffect(() => {
    if (gateway) {
      form.reset({ ...gateway, mac: formatMacAddress(gateway.mac) });
      startTransition(async () => {
        try {
          const response = await showGatewayHistoryAction(gateway.id);
          setHistory(response.data ?? []);
          console.log('history: ', response);
        } catch (error) {
          console.error(error);
          showError('Erro', ['Erro interno ao buscar componentes.']);
          return;
        }
      });
    }
  }, [gateway, form, showError]);

  const onSubmit = async (values: Gateway) => {
    if (readOnly) {
      return;
    }
    values.mac = cleanMacAddress(values.mac);

    startTransition(async () => {
      let result = null;
      let successMessage = '';
      console.log('Salvando', values);
      if (gateway) {
        result = await updateGatewayAction(gateway.id!, values);
        successMessage = `Gateway foi atualizada com sucesso!`;
      } else {
        result = await StoreGatewayAction(values);
        successMessage = `Gateway cadastrado com sucesso!`;
      }

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || successMessage);
      showSuccess('Sucesso', msg);

      router.push(ROUTES.GATEWAYS);
    });
  };

  // Definição das colunas para o DataTable de Histórico
  const columns: Column<ModulePublicLightingPoint>[] = [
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
      render: (point) =>
        `${point.public_place ?? ''} - ${point.number ?? ''} - ${point.neighborhood ?? ''}`,
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[120px] text-center',
      render: (point) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={point.pivot.status}
            cases={{
              1: { label: 'Ativo', variant: 'primary' },
              0: { label: 'Inativo', variant: 'danger' },
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <Card className="p-4">
      <Form {...form}>
        <form
          onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div className="grid sm:grid-cols-2 gap-4">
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
                      disabled={readOnly || isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {gateway && (
              <StatusToggleField
                control={form.control}
                name="status"
                read_only={readOnly}
                isPending={isPending}
              />
            )}
          </div>

          {readOnly && gateway && (
            <>
              <div className="font-bold text-base border-t py-2">Dados de Rede</div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="device_global_ipv6"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="mac">IPv6 do Dispositivo Global*</Label>
                      <FormControl>
                        <Input
                          value={field.value as string}
                          onChange={field.onChange}
                          disabled={readOnly || isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* Histórico de Locais de Instalação */}
              <>
                <div className="font-bold text-base border-t py-2">
                  Histório de locais de instalação
                </div>
                <div className="flex-1 overflow-auto mt-4">
                  <DataTable<ModulePublicLightingPoint>
                    columns={columns}
                    data={history}
                    loading={isPending}
                    noDataMessage="Nenhum histórico encontrado."
                  />
                </div>
              </>
            </>
          )}

          <FormActions
            readOnly={readOnly}
            isPending={isPending}
            cancelHref={ROUTES.GATEWAYS}
            backHref={ROUTES.GATEWAYS}
            editHref={ROUTES.GATEWAYS_EDIT(gateway?.id ?? 0)}
          />
          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
};
