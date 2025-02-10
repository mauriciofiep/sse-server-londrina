'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSchema } from '~/validations/operation-modes'; // <-- schemas atualizados
import { useFieldArray, useForm } from 'react-hook-form';
import {
  Card,
  Form,
  FormItem,
  FormField,
  FormControl,
  FormMessage,
  Input,
  Label,
  Button,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { storeAction } from '~/app/actions/operation-modes-standard';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';
import { DimmingPeriodRow } from './DimmingPeriodRow';

type FormValues = z.infer<typeof createSchema>;

export function NewStandardOperationModeForm() {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      description: '',
      diming_periods: [],
      functioning_mode: 'P',
      confirm_dimming_mismatch: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'diming_periods',
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await storeAction({
        description: values.description,
        functioning_mode: 'P',
        confirm_dimming_mismatch: false,
        diming_periods: values.diming_periods,
      });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Cadastrado com sucesso!');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.OPERATION_MODES_STANDARD);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <Label className="font-semibold" htmlFor="description">
                  Descrição
                </Label>
                <FormControl>
                  <Input
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Digite a descrição."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Lista dinâmica de períodos de dimerização */}
          <div>
            <div className="flex flex-col">
              <Label className="font-semibold">Períodos de Dimerização</Label>
              {/* Botão para adicionar novo período, logo abaixo do Label */}
              <Button
                type="button"
                className="mt-2 w-48"
                onClick={() =>
                  append({
                    time: 1, // valor padrão inicial
                    power: 1, // valor padrão inicial
                  })
                }
              >
                + Adicionar Período
              </Button>
            </div>

            {/* Renderiza cada período usando o componente */}
            {fields.map((field, index) => (
              <DimmingPeriodRow
                key={field.id}
                fieldId={field.id}
                index={index}
                control={form.control}
                onRemove={remove}
              />
            ))}
          </div>

          <SaveCancelFormActions
            cancelHref={ROUTES.OPERATION_MODES_STANDARD}
            isPending={isPending}
          />

          {isPending && <p className="text-center">Salvando...</p>}
        </form>
      </Form>
    </Card>
  );
}
