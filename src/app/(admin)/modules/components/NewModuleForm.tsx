'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSchema } from '~/validations/modules'; // <-- schemas atualizados
import { useForm } from 'react-hook-form';
import { Card, Form, FormItem, FormField, FormControl, FormMessage, Label } from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { storeAction } from '~/app/actions/modules';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { InputMACField } from '../../../../components/form/InputMACField';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';
import { cleanMacAddress } from '~/misc/format';

type FormValues = z.infer<typeof createSchema>;

export function NewModuleForm() {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      // Exemplo: se estiver criando, começa vazio. Se for edição, você pode setar aqui:
      mac: '',
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await storeAction({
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

      router.push(ROUTES.MODULES);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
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

          <SaveCancelFormActions cancelHref={ROUTES.MODULES} isPending={isPending} />

          {isPending && <p className="text-center">Salvando...</p>}
        </form>
      </Form>
    </Card>
  );
}
