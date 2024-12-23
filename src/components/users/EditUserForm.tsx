'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  Toggle,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateUserAction } from '~/app/actions/users';
import { updateUserSchema } from '~/validations/users';
import { EditUserFormProps } from '~/interfaces/users';

type FormValues = z.infer<typeof updateUserSchema>;

export function EditUserForm({ userData, profiles, readOnly = false }: EditUserFormProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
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
    if (readOnly) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateUserAction(userData.id, {
        name: values.name,
        email: values.email,
        profile_id: values.profile_id,
        status: values.status,
      });

      if (!result.success) {
        setErrorMessage(result.error || 'Erro ao atualizar usuário');
        return;
      }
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
                      disabled={readOnly || isPending}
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
                      disabled={readOnly || isPending}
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
                      disabled={readOnly || isPending}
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
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <Label>Status*</Label>
                  <div className="mt-2 flex items-center space-x-2">
                    <Toggle
                      pressed={field.value === 1}
                      onPressedChange={(pressed: boolean) =>
                        !readOnly && pressed && field.onChange(1)
                      }
                      className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                      disabled={readOnly || isPending}
                    >
                      Ativo
                    </Toggle>
                    <Toggle
                      pressed={field.value === 0}
                      onPressedChange={(pressed: boolean) =>
                        !readOnly && pressed && field.onChange(0)
                      }
                      className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                      disabled={readOnly || isPending}
                    >
                      Inativo
                    </Toggle>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {errorMessage && <p className="text-red-500">{errorMessage}</p>}

          {readOnly && (
            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.USERS_EDIT(userData.id))}
                disabled={isPending}
              >
                Editar
              </Button>
              <Button
                className="bg-green-600 text-white"
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.USERS)}
                disabled={isPending}
              >
                Voltar
              </Button>
            </div>
          )}
          {!readOnly && (
            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.USERS)}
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

      <Dialog open={!!errorMessage} onOpenChange={(open: boolean) => !open && setErrorMessage('')}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Erro</DialogTitle>
          </DialogHeader>
          <p>{errorMessage}</p>
          <DialogFooter>
            <Button onClick={() => setErrorMessage('')}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
