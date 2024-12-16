'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserSchema } from '~/validations/users';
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
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { storeAction as createUserAction } from '~/app/actions/users';
import { NewUserFormProps } from '~/interfaces/users';

type FormValues = z.infer<typeof createUserSchema>;

export function NewUserForm({ profiles }: NewUserFormProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      profile_id: 0,
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await createUserAction({
        name: values.name,
        email: values.email,
        profile_id: values.profile_id,
      });

      if (!result.success) {
        setErrorMessage(result.error || 'Erro ao criar usuário');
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
                <FormItem>
                  <Label htmlFor="email">Email*</Label>
                  <FormControl>
                    <Input id="email" placeholder="Digite o email" {...field} />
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
                    >
                      <SelectTrigger id="profile" className="mt-2 w-full">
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
          </div>

          {errorMessage && <p className="text-red-500">{errorMessage}</p>}

          <div className="flex justify-end space-x-4 mt-8">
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
