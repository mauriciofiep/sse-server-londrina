// components/parameters/EditPlatformParametersForm.tsx

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { updateAction } from '~/app/actions/parameters';
import { updateSchema } from '~/validations/parameters';

import NumericInputField from '@/components/form/NumericInputField';
import ToggleGroupField from '@/components/form/ToggleGroupField';
import {
  Card,
  DatePicker,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Label,
  ScrollArea,
  Separator,
} from '@/components/ui';
import { SaveCancelFormActions } from '~/components/form/SaveCancelFormActions';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { EditPlatformParametersFormProps } from '~/interfaces/parameters';
import { TimeInput } from '../../../../components/form/TimeInput';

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

  const considerDaylightDaving = form.watch('consider_daylight_saving');

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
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

      const msg = [] as string[];

      if (!result.success) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, value]) => {
            form.setError(key as keyof FormValues, { message: value[0] });
          });
          return;
        }

        msg.push(result.error || 'Ocorreu um erro desconhecido.');

        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Parâmetros atualizados com sucesso!');
      showSuccess('Sucesso', msg);
    });
  }

  return (
    <Card className="p-4 flex flex-col h-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          <ScrollArea>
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
                <div>
                  <NumericInputField
                    control={form.control}
                    name="max_modules_firmware_test"
                    label="Quantidade máxima de módulos de telegestão para testes de atualização de firmware"
                    // unit="qtd"
                    disabled={isPending}
                  />
                </div>
              </div>

              <Separator className="my-4 flex-shrink-0" />

              {/* Luminárias Acesas Apagadas*/}
              <h2 className="font-semibold text-md mb-4">Limites para geração de ocorrências</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Desligada */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Desligada</h4>
                  <p className="text-xs text-gray-500 mb-2">Percentual de Potência (%)</p>
                  <div className="flex items-start gap-2">
                    <NumericInputField
                      control={form.control}
                      name="off_power_min"
                      placeholder="0"
                      unit="%"
                      disabled={isPending}
                    />

                    <span className="text-sm text-muted-foreground py-[8px]">até</span>

                    <NumericInputField
                      control={form.control}
                      name="off_power_max"
                      placeholder="5"
                      unit="%"
                      disabled={isPending}
                    />
                  </div>
                </div>

                {/* Ligada */}
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Ligada</h4>
                  <p className="text-xs text-gray-500 mb-2">Percentual de Potência (%)</p>
                  <div className="flex items-start gap-2">
                    <NumericInputField
                      control={form.control}
                      name="on_power_min"
                      placeholder="95"
                      unit="%"
                      disabled={isPending}
                    />

                    <span className="text-sm text-muted-foreground py-[8px]">até</span>

                    <NumericInputField
                      control={form.control}
                      name="on_power_max"
                      placeholder="105"
                      unit="%"
                      disabled={isPending}
                    />
                  </div>
                </div>
              </div>
              {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="time_consider_on_day"
                  label="Tempo para considerar luminária acesa durante o dia"
                  unit="segundos"
                  disabled={isPending}
                />

                <NumericInputField
                  control={form.control}
                  name="time_consider_off_day"
                  label="Tempo para considerar luminária apagada durante a noite"
                  unit="segundos"
                  disabled={isPending}
                />
              </div> */}

              <Separator className="my-4 flex-shrink-0" />

              {/* Luminárias Acesas Apagadas*/}
              <h2 className="font-semibold text-md mb-4">Luminárias Acesas / Apagadas</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <NumericInputField
                  control={form.control}
                  name="time_consider_on_day"
                  label="Tempo para considerar luminária acesa durante o dia"
                  unit="segundos"
                  disabled={isPending}
                />

                <NumericInputField
                  control={form.control}
                  name="time_consider_off_day"
                  label="Tempo para considerar luminária apagada durante a noite"
                  unit="segundos"
                  disabled={isPending}
                />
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
                          notNull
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
                          notNull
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

              {considerDaylightDaving && (
                <>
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
                              onChange={(date) => field.onChange(date ?? null)}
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
                              onChange={(date) => field.onChange(date ?? null)}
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
                          <Label className="font-bold">
                            Horário para considerar ligada (Verão)
                          </Label>
                          <FormControl>
                            <TimeInput
                              className="max-w-24"
                              value={field.value ?? undefined}
                              disabled={isPending}
                              onChange={field.onChange}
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
                          <Label className="font-bold">
                            Horário para considerar desligada (Verão)
                          </Label>
                          <FormControl>
                            <TimeInput
                              className="max-w-24"
                              value={field.value ?? undefined}
                              disabled={isPending}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator className="my-4 flex-shrink-0" />
                </>
              )}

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
          </ScrollArea>

          <SaveCancelFormActions cancelHref={ROUTES.HOME} isPending={isPending} />
        </form>
      </Form>
      {/* Diálogo de Mensagem gerenciado pelo contexto */}
    </Card>
  );
}
