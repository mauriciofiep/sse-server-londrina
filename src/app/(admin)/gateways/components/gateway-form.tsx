'use client';

import { useEffect, useTransition } from 'react';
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
// import { showGatewayHistoryAction } from '~/app/actions/gateways';
// import { Column, DataTable } from '~/components/DataTable';
// import { formatDate } from '~/misc/format';
// import { PublicLightingPoint } from '~/interfaces/modules';

interface GatewayFormProps {
  gateway?: Gateway;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export const GatewayForm = ({ gateway, schema, readOnly = false }: GatewayFormProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: gateway,
  });

  useEffect(() => {
    if (gateway) {
      form.reset(gateway);
      // startTransition(async () => {
      //   try {
      //     const response = await showGatewayHistoryAction(gateway.id);
      //     console.log('history: ', response);
      //   } catch (error) {
      //     console.error(error);
      //     showError('Erro', ['Erro interno ao buscar componentes.']);
      //     return;
      //   }
      // });
    }
  }, [gateway, form, showError]);

  const onSubmit = async (values: Gateway) => {
    if (readOnly) {
      return;
    }

    startTransition(async () => {
      const result = { success: true, error: null, message: null };
      let successMessage = '';
      console.log('Salvando', values);
      if (gateway) {
        // result = await updateGatewayAction(gateway.id!, values);
        successMessage = `Gateway foi atualizada com sucesso!`;
      } else {
        // result = await storeGatewayAction(values);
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

  // Ordena os pontos por installation_date descendente
  // const sortedPoints = useMemo(() => {
  //   const points = gateway?.public_lighting_points ?? [];

  //   return [...points].sort((a, b) => {
  //     const dateA = a.pivot.installation_date ? Date.parse(a.pivot.installation_date) : 0;
  //     const dateB = b.pivot.installation_date ? Date.parse(b.pivot.installation_date) : 0;

  //     return dateB - dateA; // Ordem descendente: mais recente primeiro
  //   });
  // }, [gateway?.public_lighting_points]);

  // Definição das colunas para o DataTable de Histórico
  // const columns: Column<PublicLightingPoint>[] = [
  //   {
  //     key: 'installation_date',
  //     header: 'Data de Instalação',
  //     width: 'w-[200px]',
  //     render: (point) =>
  //       point.pivot.installation_date
  //         ? formatDate(point.pivot.installation_date)
  //         : 'Data não disponível',
  //   },
  //   {
  //     key: 'tag',
  //     header: 'Ponto IP Vinculado',
  //     width: 'w-[200px]',
  //     render: (point) => point.tag ?? '',
  //   },
  //   {
  //     key: 'localizacao',
  //     header: 'Localização',
  //     width: 'w-[200px]',
  //     render: (point) =>
  //       `${point.public_place ?? ''} - ${point.number ?? ''} - ${point.neighborhood ?? ''}`,
  //   },
  //   {
  //     key: 'status',
  //     header: 'Status',
  //     width: 'w-[100px]',
  //     render: (point) => point.pivot.status,
  //   },
  // ];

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
              {/* {sortedPoints.length > 0 && (
                <>
                  <div className="font-bold text-base border-t py-2">
                    Histório de locais de instalação
                  </div>
                  <div className="flex-1 overflow-auto mt-4">
                    <DataTable<(typeof sortedPoints)[0]>
                      columns={columns}
                      data={sortedPoints}
                      loading={isPending}
                      noDataMessage="Nenhum histórico encontrado."
                      maxHeight="220px"
                    />
                  </div>
                </>
              )} */}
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
