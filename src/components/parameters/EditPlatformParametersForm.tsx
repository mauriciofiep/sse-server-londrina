'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateSchema } from '~/validations/parameters';
import { updateAction } from '~/app/actions/parameters';
import { z } from 'zod';

import {
  Card,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Checkbox,
  Toggle,
  Form,
  FormField,
  FormItem,
  FormControl,
  Label,
  FormMessage,
  Separator,
  DatePicker,
} from '@/components/ui';

import { EditPlatformParametersFormProps } from '~/interfaces/parameters';
import { TimeInput } from './TimeInput';

type FormValues = z.infer<typeof updateSchema>;

export function EditPlatformParametersForm({ initialData }: EditPlatformParametersFormProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Format initialData time fields to 'HH:mm'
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

  // react-hook-form + zod
  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: formattedInitialData,
  });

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

      if (!result.success) {
        console.error('Erro ao atualizar parâmetros:', result.error);
        setErrorMessage(result.error!);
        return;
      }

      console.log('Parâmetros atualizados com sucesso!', result.message);
      setSuccessMessage(result.message!);
    });
  }

  return (
    <Card className="p-4 flex flex-col h-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full min-h-0">
          <div className="flex-grow overflow-auto mt-4 min-h-0">
            <div className="pr-2">
              {/* Primeira linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="max_selection_points"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-1/2">
                      <Label className="font-bold">
                        Quantidade máxima para seleções múltiplas de pontos IP no mapa
                      </Label>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          className="max-w-24"
                          disabled={isPending}
                          onChange={(e) => {
                            const value = parseInt(e.target.value, 10);

                            if (Number.isNaN(value)) {
                              field.onChange('');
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
                  name="min_points_for_theft_alert"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">
                        Quantidade mínima de pontos IP para considerar alerta de furto de fiação
                      </Label>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          className="max-w-24"
                          disabled={isPending}
                          onChange={(e) => {
                            const value = parseInt(e.target.value, 10);

                            if (Number.isNaN(value)) {
                              field.onChange('');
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

              {/* Segunda linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="max_temp_operation_time"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">
                        Tempo máximo para o modo de operação temporário
                      </Label>
                      <FormControl>
                        <div className="flex items-center">
                          <Input
                            type="number"
                            {...field}
                            className="max-w-24"
                            disabled={isPending}
                            onChange={(e) => {
                              const value = parseInt(e.target.value, 10);

                              if (Number.isNaN(value)) {
                                field.onChange('');
                                return;
                              }
                              field.onChange(value);
                            }}
                          />
                          <span className="ml-2">horas</span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="min_points_for_anomaly"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">
                        Quantidade mínima de pontos IP para considerar anormalidade
                      </Label>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          className="max-w-24"
                          disabled={isPending}
                          onChange={(e) => {
                            const value = parseInt(e.target.value, 10);

                            if (Number.isNaN(value)) {
                              field.onChange('');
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

              {/* Terceira linha */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="proximity_radius"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">
                        Raio para avaliar situação de pontos IP próximos
                      </Label>
                      <FormControl>
                        <div className="flex items-center">
                          <Input
                            type="number"
                            {...field}
                            className="max-w-24"
                            disabled={isPending}
                            onChange={(e) => {
                              const value = parseInt(e.target.value, 10);

                              if (Number.isNaN(value)) {
                                field.onChange('');
                                return;
                              }
                              field.onChange(value);
                            }}
                          />
                          <span className="ml-2">metros</span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="max_command_duration"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Tempo máximo para a duração de comandos</Label>
                      <FormControl>
                        <div className="flex items-center">
                          <Input
                            type="number"
                            {...field}
                            className="max-w-24"
                            disabled={isPending}
                            onChange={(e) => {
                              const value = parseInt(e.target.value, 10);

                              if (Number.isNaN(value)) {
                                field.onChange('');
                                return;
                              }
                              field.onChange(value);
                            }}
                          />
                          <span className="ml-2">minutos</span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Quarta linha (apenas um input) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <FormField
                  control={form.control}
                  name="max_connection_loss_time"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">
                        Tempo máximo para determinar a perda de conexão
                      </Label>
                      <FormControl>
                        <div className="flex items-center">
                          <Input
                            type="number"
                            {...field}
                            className="max-w-24"
                            disabled={isPending}
                            onChange={(e) => {
                              const value = parseInt(e.target.value, 10);

                              if (Number.isNaN(value)) {
                                field.onChange('');
                                return;
                              }
                              field.onChange(value);
                            }}
                          />
                          <span className="ml-2">segundos</span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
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
              <FormField
                control={form.control}
                name="consider_daylight_saving"
                render={({ field }) => (
                  <FormItem className="mb-4 flex items-center space-x-2">
                    <FormControl>
                      <div className="flex items-center">
                        <Checkbox
                          checked={field.value}
                          disabled={isPending}
                          onCheckedChange={field.onChange}
                        />
                        <span className="ml-2">Considerar Horário de Verão</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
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
                      <Label className="font-bold">Horário para considerar ligada</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value ?? undefined}
                          disabled={isPending}
                          onChange={(value) => {
                            // if value is empty, set to null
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
                      <Label className="font-bold">Horário para considerar desligada</Label>
                      <FormControl>
                        <TimeInput
                          className="max-w-24"
                          value={field.value ?? undefined}
                          disabled={isPending}
                          onChange={(value) => {
                            // if value is empty, set to null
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
                {/* Gerenciamento de Anomalias */}
                <FormField
                  control={form.control}
                  name="manage_anomalies"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Gerenciamento de anormalidades ativo?*</Label>
                      <div className="mt-2 flex items-center space-x-2">
                        <Toggle
                          pressed={field.value === true}
                          onPressedChange={(pressed: boolean) => pressed && field.onChange(1)}
                          className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                          disabled={isPending}
                        >
                          Sim
                        </Toggle>
                        <Toggle
                          pressed={field.value === false}
                          onPressedChange={(pressed: boolean) => pressed && field.onChange(0)}
                          className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                          disabled={isPending}
                        >
                          Não
                        </Toggle>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Gerenciamento de Alertas */}
                <FormField
                  control={form.control}
                  name="manage_alerts"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="font-bold">Gerenciamento de alertas ativo?*</Label>
                      <div className="mt-2 flex items-center space-x-2">
                        <Toggle
                          pressed={field.value === true}
                          onPressedChange={(pressed: boolean) => pressed && field.onChange(1)}
                          className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                          disabled={isPending}
                        >
                          Sim
                        </Toggle>
                        <Toggle
                          pressed={field.value === false}
                          onPressedChange={(pressed: boolean) => pressed && field.onChange(0)}
                          className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                          disabled={isPending}
                        >
                          Não
                        </Toggle>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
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

      <Dialog
        open={!!successMessage}
        onOpenChange={(open: boolean) => !open && setSuccessMessage('')}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sucesso</DialogTitle>
          </DialogHeader>
          <p>{successMessage}</p>
          <DialogFooter>
            <Button onClick={() => setSuccessMessage('')}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
