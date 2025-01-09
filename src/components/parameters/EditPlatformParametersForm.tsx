// components/parameters/EditPlatformParametersForm.tsx

'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateSchema } from '~/validations/parameters';
import { updateAction } from '~/app/actions/parameters';
import { z } from 'zod';

import {
  Card,
  Button,
  Separator,
  DatePicker,
  Form,
  FormField,
  FormItem,
  FormMessage,
  FormControl,
  Label,
} from '@/components/ui';
import { EditPlatformParametersFormProps } from '~/interfaces/parameters';
import { TimeInput } from './TimeInput';
import NumericInputField from '@/components/form/NumericInputField';
import ToggleGroupField from '@/components/form/ToggleGroupField';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

type FormValues = z.infer<typeof updateSchema>;

export function EditPlatformParametersForm({ initialData }: EditPlatformParametersFormProps) {
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  // Formatação dos campos de tempo
  const formattedInitialData = {
    ...initialData,
    light_on_time: initialData.light_on_time?.slice(0, 5) || '',
    light_off_time: initialData.light_off_time?.slice(0, 5) || '',
    light_on_time_summer: initialData.light_on_time_summer?.slice(0, 5) || null,
    light_off_time_summer: initialData.light_off_time_summer?.slice(0, 5) || null,
    daylight_saving_start: initialData.daylight_saving_start
      ? new Date(initialData.daylight_saving_start)
      : null,
    daylight_saving_end: initialData.daylight_saving_end
      ? new Date(initialData.daylight_saving_end)
      : null,
  };

  // Configuração do react-hook-form com zod
  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: formattedInitialData,
  });

  async function onSubmit(values: FormValues) {
    console.log('Valores a serem enviados:', values);

    startTransition(async () => {
      console.log('Valores a serem enviados:', values);

      const newValues = {
        ...values,
        daylight_saving_start: values.daylight_saving_start
          ? new Date(values.daylight_saving_start)
          : null,
        daylight_saving_end: values.daylight_saving_end
          ? new Date(values.daylight_saving_end)
          : null,
        light_on_time_summer: values.light_on_time_summer ? values.light_on_time_summer : null,
        light_off_time_summer: values.light_off_time_summer ? values.light_off_time_summer : null,
      };

      const result = await updateAction(newValues);

      if (!result.success) {
        console.error('Erro ao atualizar parâmetros:', result.error);
        showError('Erro', result.error || 'Ocorreu um erro desconhecido.');
        return;
      }

      console.log('Parâmetros atualizados com sucesso!', result.message);
      showSuccess('Sucesso', result.message || 'Parâmetros atualizados com sucesso!');
    });
  }

  return (
    <Card className="p-4 flex flex-col h-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          <div className="flex-grow overflow-auto mt-4 min-h-0">
            <div className="pr-2">
              {/* Primeira Linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="max_selection_points"
                  label="Quantidade máxima para seleções múltiplas de pontos IP no mapa"
                  disabled={isPending}
                />

                <NumericInputField
                  control={form.control}
                  name="min_points_for_theft_alert"
                  label="Quantidade mínima de pontos IP para considerar alerta de furto de fiação"
                  disabled={isPending}
                />
              </div>

              {/* Segunda Linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="max_temp_operation_time"
                  label="Tempo máximo para o modo de operação temporário"
                  unit="horas"
                  disabled={isPending}
                />

                <NumericInputField
                  control={form.control}
                  name="min_points_for_anomaly"
                  label="Quantidade mínima de pontos IP para considerar anormalidade"
                  disabled={isPending}
                />
              </div>

              {/* Terceira Linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="proximity_radius"
                  label="Raio para avaliar situação de pontos IP próximos"
                  unit="metros"
                  disabled={isPending}
                />

                <NumericInputField
                  control={form.control}
                  name="max_command_duration"
                  label="Tempo máximo para a duração de comandos"
                  unit="minutos"
                  disabled={isPending}
                />
              </div>

              {/* Quarta Linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="max_connection_loss_time"
                  label="Tempo máximo para determinar a perda de conexão"
                  unit="segundos"
                  disabled={isPending}
                />
                {/* Espaço vazio para manter a estrutura de duas colunas */}
                <div></div>
              </div>

              <Separator className="my-4 flex-shrink-0" />

              {/* Funcionamento de Luminárias */}
              <h2 className="font-semibold text-md mb-4">Funcionamento de Luminárias</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="light_on_time"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Horário para considerar ligada</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value}
                          disabled={isPending}
                          onChange={(value) => field.onChange(value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="light_off_time"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Horário para considerar desligada</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value}
                          disabled={isPending}
                          onChange={(value) => field.onChange(value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Horário de Verão */}
              <ToggleGroupField
                control={form.control}
                name="consider_daylight_saving"
                label="Considerar Horário de Verão"
                disabled={isPending}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="daylight_saving_start"
                  render={({ field }) => (
                    <FormItem className="flex flex-col space-y-2">
                      <Label className="font-bold">Data do início do horário de verão</Label>
                      <FormControl>
                        <DatePicker
                          value={field.value ?? undefined}
                          onChange={field.onChange}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="daylight_saving_end"
                  render={({ field }) => (
                    <FormItem className="flex flex-col space-y-2">
                      <Label className="font-bold">Data do fim do horário de verão</Label>
                      <FormControl>
                        <DatePicker
                          value={field.value ?? undefined}
                          onChange={field.onChange}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="light_on_time_summer"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Horário para considerar ligada (Verão)</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value ?? undefined}
                          disabled={isPending}
                          onChange={(value) => {
                            if (!value) {
                              field.onChange(null);
                              return;
                            }
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="light_off_time_summer"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Horário para considerar desligada (Verão)</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value ?? undefined}
                          disabled={isPending}
                          onChange={(value) => {
                            if (!value) {
                              field.onChange(null);
                              return;
                            }
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator className="my-4 flex-shrink-0" />

              {/* Gerenciamento de Anomalias e Alertas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <ToggleGroupField
                  control={form.control}
                  name="manage_anomalies"
                  label="Gerenciamento de anormalidades ativo?*"
                  disabled={isPending}
                />

                <ToggleGroupField
                  control={form.control}
                  name="manage_alerts"
                  label="Gerenciamento de alertas ativo?*"
                  disabled={isPending}
                />
              </div>
            </div>
          </div>
          <div className="flex-shrink-0 flex justify-end space-x-4 mt-4">
            <Button type="submit" disabled={isPending}>
              Salvar
            </Button>
          </div>
        </form>
      </Form>
      {/* Diálogo de Mensagem gerenciado pelo contexto */}
    </Card>
  );
}
