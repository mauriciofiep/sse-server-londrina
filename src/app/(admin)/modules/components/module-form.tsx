'use client';

import {
  Card,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
  LoadingSpinner,
} from '@/components/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { storeModuleAction, updateModuleAction } from '~/app/actions/modules';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import { FormActions } from '~/components/form/FormActions';
import { InputMACField } from '~/components/form/InputMACField';
import { StatusToggleField } from '~/components/form/StatusToggleField';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Module, ModulePublicLightingPoint } from '~/interfaces/modules';
import { cleanMacAddress, formatDate, formatMacAddress } from '~/misc/format';

interface ModuleFormProps {
  module?: Module;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export const ModuleForm = ({ module, schema, readOnly = false }: ModuleFormProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const [history, setHistory] = useState<ModulePublicLightingPoint[]>([]);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: module,
  });

  useEffect(() => {
    if (module) {
      form.reset({ ...module, mac: formatMacAddress(module.mac) });

      if (module.public_lighting_points) {
        const points = module.public_lighting_points ?? [];
        const sorted = [...points].sort((a, b) => {
          const dateA = a.pivot.installation_date ? Date.parse(a.pivot.installation_date) : 0;
          const dateB = b.pivot.installation_date ? Date.parse(b.pivot.installation_date) : 0;
          return dateB - dateA;
        });

        setHistory(sorted);
      }
    }
  }, [module, form]);

  const onSubmit = async (values: Module) => {
    if (readOnly) {
      return;
    }
    values.mac = cleanMacAddress(values.mac);

    startTransition(async () => {
      let result = null;

      let successMessage = '';
      if (module) {
        result = await updateModuleAction(module.id!, values);
        successMessage = `Modulo foi atualizada com sucesso!`;
      } else {
        result = await storeModuleAction(values);
        successMessage = `Modulo cadastrado com sucesso!`;
      }

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || successMessage);
      showSuccess('Sucesso', msg);

      router.push(ROUTES.MODULES);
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
                      maxLength={23}
                      placeholder="00:00:00:00:00:00:00:00"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {module && (
              <StatusToggleField
                control={form.control}
                name="status"
                read_only={readOnly}
                isPending={isPending}
              />
            )}
          </div>

          {readOnly && module && (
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

                <FormField
                  control={form.control}
                  name="border_houter_ipv6"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="border_houter_ipv6">IPv6 do Gateway*</Label>
                      <FormControl>
                        <Input
                          id="border_houter_ipv6"
                          value={field.value as string}
                          onChange={field.onChange}
                          disabled={readOnly || isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="primary_parent_ipv6"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="primary_parent_ipv6">IPv6 do parente primário*</Label>
                      <FormControl>
                        <Input
                          id="primary_parent_ipv6"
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
            cancelHref={ROUTES.MODULES}
            backHref={ROUTES.MODULES}
            editHref={ROUTES.MODULES_EDIT(module?.id ?? 0)}
          />
          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
};
