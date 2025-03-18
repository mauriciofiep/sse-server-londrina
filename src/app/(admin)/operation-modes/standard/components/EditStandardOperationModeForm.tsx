// app/(admin)/operation-modes/EditStandardOperationModeForm.tsx

'use client';

import { useTransition } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Control, useFieldArray, useForm } from 'react-hook-form';

import {
  Card,
  Form,
  FormItem,
  FormField,
  FormControl,
  FormMessage,
  Label,
  Input,
  Button,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateSchema } from '~/validations/operation-modes';
import { EditOperationModeFormProps } from '~/interfaces/operation-modes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DimmingPeriodRow } from './DimmingPeriodRow';
import { FormActions } from '~/components/form/FormActions';
import { StatusToggleField } from '~/components/form/StatusToggleField';
import { updateAction } from '~/app/actions/operation-modes-standard';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { useRouter } from 'next/navigation';

type FormValues = z.infer<typeof updateSchema>;

export function EditStandardOperationModeForm({
  operation_mode,
  read_only = false,
}: EditOperationModeFormProps) {
  const router = useRouter();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      description: operation_mode?.description || '',
      dimming_periods: operation_mode?.dimming_periods || [],
      functioning_mode: operation_mode?.functioning_mode || '',
      confirm_dimming_mismatch: operation_mode?.confirm_dimming_mismatch || false,
      status: (operation_mode?.status ?? 0) as 0 | 1,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'dimming_periods',
  });

  async function onSubmit(values: FormValues) {
    if (read_only) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateAction(operation_mode.id, values);

      const msg: string[] = [];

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

      msg.push(result.message || 'Atualizado com sucesso!');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.OPERATION_MODES_STANDARD);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Label className="font-semibold" htmlFor="description">
                    Descrição
                  </Label>
                  <FormControl>
                    <Input
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Digite a descrição."
                      disabled={read_only}
                    />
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
                disabled={read_only}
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
                        control={form.control as unknown as Control<Omit<FormValues, 'status'>>}
                        onRemove={remove}
                        disabled={read_only}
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

          <FormActions
            readOnly={read_only}
            isPending={isPending}
            cancelHref={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode.id)}
            backHref={ROUTES.OPERATION_MODES_STANDARD}
            editHref={ROUTES.OPERATION_MODES_STANDARD_EDIT(operation_mode.id)}
          />

          {isPending && <p className="text-center">Salvando...</p>}
        </form>
      </Form>
    </Card>
  );
}
