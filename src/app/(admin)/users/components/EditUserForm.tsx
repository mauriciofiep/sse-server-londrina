'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateUserAction } from '~/app/actions/users';
import { updateUserSchema } from '~/validations/users';
import { EditUserFormProps } from '~/interfaces/users';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { StatusToggleField } from '../../../../components/form/StatusToggleField';
import { FormActions } from '~/components/form/FormActions';

type FormValues = z.infer<typeof updateUserSchema>;

export function EditUserForm({ userData, profiles, read_only = false }: EditUserFormProps) {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      name: userData.name,
      email: userData.email,
      profile_id: userData.profile_id,
      status: userData.status === 1 ? 1 : 0,
    },
  });

  async function onSubmit(values: FormValues) {
    if (read_only) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateUserAction(userData.id, {
        name: values.name,
        email: values.email,
        profile_id: values.profile_id,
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

      router.push(ROUTES.USERS);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="name">Nome*</Label>
                  <FormControl>
                    <Input
                      id="name"
                      placeholder="Digite o nome"
                      {...field}
                      disabled={read_only || isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="email">Email*</Label>
                  <FormControl>
                    <Input
                      id="email"
                      placeholder="Digite o email"
                      {...field}
                      disabled={read_only || isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="profile_id"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="profile">Perfil*</Label>
                  <FormControl>
                    <Select
                      onValueChange={(val: string) => field.onChange(Number(val))}
                      value={field.value === 0 ? '' : field.value.toString()}
                      disabled={read_only || isPending}
                    >
                      <SelectTrigger id="profile" className="mt-2">
                        <SelectValue placeholder="Selecione o Perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Perfis</SelectLabel>
                          {profiles.map((p) => (
                            <SelectItem key={p.id} value={p.id.toString()}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status - Ativo/Inativo */}
            <StatusToggleField
              control={form.control}
              name="status"
              read_only={read_only}
              isPending={isPending}
            />
          </div>

          <FormActions
            readOnly={read_only}
            isPending={isPending}
            cancelHref={ROUTES.USERS}
            backHref={ROUTES.USERS}
            editHref={ROUTES.USERS_EDIT(userData.id)}
          />

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
