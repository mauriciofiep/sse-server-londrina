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
  Input,
  Label,
  LoadingSpinner,
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  storeTelemanagementAction,
  updateTelemanagementAction,
} from '~/app/actions/telemanagement-parameters';
import { FormActions } from '~/components/form/FormActions';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Telemanagement } from '~/interfaces/telemanagement-params';
import { StatusToggleField } from '~/components/form/StatusToggleField';

interface TelemanagementFormProps {
  telemanagement?: Telemanagement;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export function TelemanagementForm({
  telemanagement,
  schema,
  readOnly = false,
}: TelemanagementFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      description: '',
      lux_to_turn_off_the_lamp: 0,
      lux_to_turn_on_the_lamp: 0,
      time_to_send_status: 0,
      status: 1,
    },
  });

  useEffect(() => {
    if (telemanagement) {
      form.reset({
        description: telemanagement.description,
        lux_to_turn_off_the_lamp: telemanagement.lux_to_turn_off_the_lamp,
        lux_to_turn_on_the_lamp: telemanagement.lux_to_turn_on_the_lamp,
        time_to_send_status: telemanagement.time_to_send_status,
        status: telemanagement.status,
      });
    }
  }, [telemanagement, form]);

  async function onSubmit(values: Telemanagement) {
    if (readOnly) {
      return;
    }

    startTransition(async () => {
      let result = null;
      let successMessage = '';
      if (telemanagement) {
        result = await updateTelemanagementAction(telemanagement.id!, values);
        successMessage = `Configuração de Telegestão foi atualizada com sucesso!`;
      } else {
        result = await storeTelemanagementAction(values);
        successMessage = `Configuração de Telegestão cadastrada com sucesso!`;
      }

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || successMessage);
      showSuccess('Sucesso', msg);

      router.push(ROUTES.PARAMETERS_TELEMANAGEMENT);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form
          onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4">
            <div className="grid  sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="description">Descrição*</Label>
                    <FormControl>
                      <Input
                        id="description"
                        placeholder="Digite a descrição"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {telemanagement && (
                <StatusToggleField control={form.control} name="status" read_only={readOnly} />
              )}
            </div>

            <div className="font-bold text-lg border-t py-2">Status</div>
            <FormField
              control={form.control}
              name="time_to_send_status"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="time_to_send_status" className="font-bold">
                    Tempo de envio de status
                  </Label>
                  <FormControl>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="time_to_send_status"
                        placeholder="Seg."
                        className="w-20"
                        value={field.value || ''}
                        onChange={(e) =>
                          field.onChange(e.target.value ? Number(e.target.value) : '')
                        }
                        onBlur={field.onBlur}
                        disabled={readOnly}
                      />
                      <span>Segundos</span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="font-bold text-lg border-t py-2">Luz do foto sensor</div>
            <div className="grid  sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="lux_to_turn_on_the_lamp"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="lux_to_turn_on_the_lamp">
                      Lux do fotossensor para ligar a luminária
                    </Label>
                    <FormControl>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="lux_to_turn_on_the_lamp"
                          placeholder="Lux"
                          className="w-20"
                          value={field.value || ''}
                          onChange={(e) =>
                            field.onChange(e.target.value ? Number(e.target.value) : '')
                          }
                          onBlur={field.onBlur}
                          disabled={readOnly}
                        />
                        <span>Lux</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lux_to_turn_off_the_lamp"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="lux_to_turn_off_the_lamp">
                      Lux do fotossensor para desligar a luminária
                    </Label>
                    <FormControl>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="lux_to_turn_off_the_lamp"
                          placeholder="Lux"
                          className="w-20"
                          value={field.value || ''}
                          onChange={(e) =>
                            field.onChange(e.target.value ? Number(e.target.value) : '')
                          }
                          onBlur={field.onBlur}
                          disabled={readOnly}
                        />
                        <span>Lux</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <FormActions
            readOnly={readOnly}
            isPending={isPending}
            cancelHref={ROUTES.PARAMETERS_TELEMANAGEMENT}
            backHref={ROUTES.PARAMETERS_TELEMANAGEMENT}
            editHref={ROUTES.PARAMETERS_TELEMANAGEMENT_EDIT(telemanagement?.id ?? 0)}
          />
          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
