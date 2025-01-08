'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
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
  Toggle,
  Textarea,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateComponentAction } from '~/app/actions/components';
import { updateSchema } from '~/validations/components';
import { EditComponentFormProps } from '~/interfaces/components';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

type FormValues = z.infer<typeof updateSchema>;

export function EditComponentForm({
  component,
  component_types,
  read_only = false,
}: EditComponentFormProps) {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      name: component.name,
      additional_information: component.additional_information,
      component_type_id: component.component_type_id,
      status: component.status === 1 ? 1 : 0,
    },
  });

  async function onSubmit(values: FormValues) {
    if (read_only) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateComponentAction(component.id, {
        name: values.name,
        additional_information: values.additional_information,
        component_type_id: values.component_type_id,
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
                      disabled={read_only || isPending}
                    >
                      <SelectTrigger id="component_type" className="mt-2">
                        <SelectValue placeholder="Selecione o Tipo" />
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
          </div>

          <FormField
            control={form.control}
            name="additional_information"
            render={({ field }) => (
              <FormItem>
                <Label htmlFor="additional_information">Informações Complementares</Label>
                <FormControl>
                  <Textarea
                    id="additional_information"
                    {...field}
                    disabled={read_only || isPending}
                  />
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
                      !read_only && pressed && field.onChange(1)
                    }
                    className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                    disabled={read_only || isPending}
                  >
                    Ativo
                  </Toggle>
                  <Toggle
                    pressed={field.value === 0}
                    onPressedChange={(pressed: boolean) =>
                      !read_only && pressed && field.onChange(0)
                    }
                    className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                    disabled={read_only || isPending}
                  >
                    Inativo
                  </Toggle>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {read_only && (
            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.COMPONENTS_EDIT(component.id))}
                disabled={isPending}
              >
                Editar
              </Button>
              <Button
                className="bg-green-600 text-white"
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.COMPONENTS)}
                disabled={isPending}
              >
                Voltar
              </Button>
            </div>
          )}
          {!read_only && (
            <div className="flex justify-end space-x-4">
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
          )}

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
