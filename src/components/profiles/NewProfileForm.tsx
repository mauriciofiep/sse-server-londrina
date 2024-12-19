'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createProfileSchema } from '~/validations/profiles';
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
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
  Separator,
  Checkbox,
  LoadingSpinner,
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { storeAction as createProfileAction } from '~/app/actions/profiles';
import { NewProfileFormProps } from '~/interfaces/profiles';
import { useState } from 'react';

type FormValues = z.infer<typeof createProfileSchema>;

export function NewProfileForm({ groupedPermissions }: NewProfileFormProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: {
      name: '',
      permissions: [],
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await createProfileAction({
        name: values.name,
        permissions: values.permissions,
      });
      if (!result.success) {
        setErrorMessage(result.error || 'Erro ao criar perfil');
        return;
      }
      router.push(ROUTES.PROFILES);
    });
  }

  return (
    <Card className="p-4 flex flex-col h-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          {/* Seção Superior: Nome do Perfil */}
          <div className="flex-shrink-0">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="profileName">Nome do Perfil*</Label>
                  <FormControl>
                    <Input id="profileName" placeholder="Digite o Nome do Perfil" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator className="my-4 flex-shrink-0" />

          {/* FormField das permissões com título e mensagem fixos acima e lista rolável abaixo */}
          <FormField
            control={form.control}
            name="permissions"
            render={({ field }) => (
              <FormItem className="flex flex-col flex-grow min-h-0">
                {/* Parte fixa (sem scroll): Título, Descrição e Mensagem de Erro */}
                <div className="flex-shrink-0">
                  <h2 className="text-lg font-bold mb-2">PERMISSÕES DE ACESSO</h2>
                  <p className="text-sm text-gray-600 mb-2">Funcionalidades Acessíveis*</p>
                  <FormMessage />
                </div>

                {/* Parte Rolável: Lista de permissões */}
                <div className="flex-grow overflow-auto mt-4 min-h-0">
                  <div className="pr-2">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-8">
                      {groupedPermissions.map((group) => (
                        <div key={group.group_identifier}>
                          <h3 className="font-bold mb-2">{group.group}</h3>
                          <div className="space-y-3">
                            {group.permissions.map((perm) => {
                              const checked = field.value.includes(perm.name);
                              return (
                                <div key={perm.name} className="flex items-center space-x-2">
                                  <Checkbox
                                    checked={checked}
                                    onCheckedChange={(checked: boolean) => {
                                      if (checked) {
                                        field.onChange([...field.value, perm.name]);
                                      } else {
                                        field.onChange(field.value.filter((p) => p !== perm.name));
                                      }
                                    }}
                                    id={perm.name}
                                    className="h-5 w-5"
                                  />
                                  <Label htmlFor={perm.name} className="text-sm">
                                    {perm.label}
                                  </Label>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </FormItem>
            )}
          />

          {/* Seção Inferior: Botões */}
          {errorMessage && <p className="text-red-500">{errorMessage}</p>}

          <div className="flex-shrink-0 flex justify-end space-x-4 mt-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(ROUTES.PROFILES)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              Salvar
            </Button>
          </div>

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
