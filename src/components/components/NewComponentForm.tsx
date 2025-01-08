'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSchema } from '~/validations/components';
import { useForm } from 'react-hook-form';
import {
  Button,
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
  Textarea,
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';
import { storeAction } from '~/app/actions/components';
import { NewComponentFormProps } from '~/interfaces/components';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

type FormValues = z.infer<typeof createSchema>;

export function NewComponentForm({ component_types }: NewComponentFormProps) {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: '',
      additional_information: '',
      component_type_id: 0,
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await storeAction({
        name: values.name,
        additional_information: values.additional_information,
        component_type_id: values.component_type_id,
      });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');

        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Cadastrado com sucesso!');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.COMPONENTS);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="component_type_id"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="component_type">Tipo*</Label>
                  <FormControl>
                    <Select
                      onValueChange={(val: string) => field.onChange(Number(val))}
                      value={field.value === 0 ? '' : field.value.toString()}
                    >
                      <SelectTrigger id="component_type" className="mt-2 w-full">
                        <SelectValue placeholder="Selecione o Tipo do Componente" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Perfis</SelectLabel>
                          {component_types.map((p) => (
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

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="name">Modelo*</Label>
                  <FormControl>
                    <Input id="name" placeholder="Digite o modelo do componente" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="additional_information"
            render={({ field }) => (
              <FormItem>
                <Label htmlFor="additional_information">Informações Complementares</Label>
                <FormControl>
                  <Textarea id="additional_information" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end space-x-4 mt-8">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(ROUTES.COMPONENTS)}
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
    </Card>
  );
}
