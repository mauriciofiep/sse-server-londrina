'use client';

import { useTransition } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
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
  Separator,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateUserMeAction } from '~/app/actions/user-me';
import { updateUserMeSchema } from '~/validations/users';
import { EditUserMeFormProps } from '~/interfaces/users';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';

type FormValues = z.infer<typeof updateUserMeSchema>;

export function EditUserMeForm({ userData }: EditUserMeFormProps) {
  const { showError, showSuccess } = useMessageDialog();

  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateUserMeSchema),
    defaultValues: {
      name: userData.name,
      email: userData.email,
      password: '',
      password_confirmation: '',
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await updateUserMeAction({
        name: values.name,
        email: values.email,
        password: values.password === undefined ? '' : values.password,
        password_confirmation:
          values.password_confirmation === undefined ? '' : values.password_confirmation,
      });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');

        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Atualizados com sucesso!');
      showSuccess('Sucesso', msg);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex items-start justify-between space-x-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Label htmlFor="name">Nome*</Label>
                  <FormControl>
                    <Input id="name" placeholder="Digite o nome" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Label htmlFor="email">Email*</Label>
                  <FormControl>
                    <Input id="email" placeholder="Digite o email" {...field} autoComplete="off" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <Separator className="my-4 bg-green-600" />
            <Label>
              <Label className="font-bold text-red-600">ATENÇÃO: </Label>
              Caso
              <Label className="font-bold text-red-600"> NÃO </Label>
              queira alterar sua senha, deixe os campos <Label className="font-bold">
                Senha{' '}
              </Label>{' '}
              e <Label className="font-bold">Confirmação de Senha </Label> em branco.
            </Label>
          </div>

          <div className="flex items-start justify-between space-x-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Label htmlFor="name">Senha</Label>

                  <FormControl>
                    <Input placeholder="Nova Senha" {...field} autoComplete="off" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password_confirmation"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Label htmlFor="name">Confirmação de Senha</Label>

                  <FormControl>
                    <Input placeholder="Confirme a Nova Senha" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <SaveCancelFormActions cancelHref={ROUTES.HOME} isPending={isPending} />

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
