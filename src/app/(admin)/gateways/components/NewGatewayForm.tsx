'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Card, Form, FormItem, FormField, FormControl, FormMessage, Label } from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { InputMACField } from '../../../../components/form/InputMACField';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';
import { cleanMacAddress } from '~/misc/format';
import { createGatewaySchema } from '~/validations/gateways';
import { StoreGatewayAction } from '~/app/actions/gateways';

type FormValues = z.infer<typeof createGatewaySchema>;

export function NewGatewayForm() {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createGatewaySchema),
    defaultValues: {
      mac: '',
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await StoreGatewayAction({
        mac: cleanMacAddress(values.mac),
      });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Cadastrado com sucesso!');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.GATEWAYS);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <FormField
              control={form.control}
              name="mac"
              render={({ field }) => (
                <FormItem>
                  {/* Label para MAC */}
                  <Label className="font-semibold" htmlFor="mac">
                    MAC*
                  </Label>
                  <FormControl>
                    <InputMACField value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <SaveCancelFormActions cancelHref={ROUTES.GATEWAYS} isPending={isPending} />

          {isPending && <p className="text-center">Salvando...</p>}
        </form>
      </Form>
    </Card>
  );
}
