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
  ScrollArea,
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { storeAction as createProfileAction } from '~/app/actions/profiles';
import { NewProfileFormProps } from '~/interfaces/profiles';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import Link from 'next/link';

type FormValues = z.infer<typeof createProfileSchema>;

export function NewProfileForm({ groupedPermissions }: NewProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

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

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');

        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Cadastrado com sucesso!');
      showSuccess('Sucesso', msg);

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
                <ScrollArea className="flex-grow rounded-md border">
                  <div className="p-4">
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
                </ScrollArea>
              </FormItem>
            )}
          />

          {/* Seção Inferior: Botões */}
          <div className="flex-shrink-0 flex justify-end space-x-4 mt-4">
            <Link href={ROUTES.PROFILES} passHref legacyBehavior>
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.PROFILES)}
                disabled={isPending}
              >
                Cancelar
              </Button>
            </Link>
            <Button type="submit" disabled={isPending}>
              Salvar
            </Button>
          </div>

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
