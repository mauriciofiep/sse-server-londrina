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
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { storeAction } from '~/app/actions/operation-modes-standard';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';
import { DimmingPeriodRow } from './DimmingPeriodRow';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';

type FormValues = z.infer<typeof createSchema>;

export function NewStandardOperationModeForm() {
  const router = useRouter();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      description: '',
      dimming_periods: [],
      functioning_mode: 'P',
      confirm_dimming_mismatch: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'dimming_periods',
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await storeAction({
        description: values.description,
        functioning_mode: 'P',
        confirm_dimming_mismatch: values?.confirm_dimming_mismatch ?? false,
        dimming_periods: values.dimming_periods,
      });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        if (result.errors) {
          setFormErrorsFromApi(result.errors, form.setError);

          if (result.errors?.dimming_periods) {
            const exceededError = result.errors.dimming_periods.find((err) =>
              err.includes('\"confirm_dimming_mismatch\": true'),
            );
            if (exceededError) {
              showConfirmation(
                'Confirmação necessária',
                [String(result.errors.dimming_periods), 'Deseja continuar mesmo assim?'],
                async () => {
                  form.setValue('confirm_dimming_mismatch', true);
                  form.handleSubmit(onSubmit)();
                },
              );
              return;
            }
          }
        } else {
          showError('Erro', [result.error || 'Ocorreu um erro desconhecido.']);
        }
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
            {!!fields.length && (
              <div className="min-w-[360px] w-full overflow-x-auto mt-3">
                <Table className="w-[500px] border-collapse">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20"></TableHead>
                      <TableHead className="w-40 text-start">Tempo* (min)</TableHead>
                      <TableHead className="w-40 text-start">Potência* (%)</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                      <DimmingPeriodRow
                        key={field.id}
                        fieldId={field.id}
                        index={index}
                        control={form.control}
                        onRemove={remove}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Erros de Dimming Periods */}
            {form.formState.errors.dimming_periods?.message && (
              <p className="text-[0.8rem] font-medium text-destructive w-[500px]">
                {form.formState.errors.dimming_periods?.message}
              </p>
            )}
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
