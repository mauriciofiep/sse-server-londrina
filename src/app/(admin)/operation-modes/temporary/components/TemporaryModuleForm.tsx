'use client';
import React, { useEffect, useState, useTransition } from 'react';
// import TemporaryMap from './TemporaryMap';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
  LoadingSpinner,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui';
import { Column, DataTable } from '~/components/DataTable';
import { LuminariesTable } from './LuminariesTable';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
// import { useRouter } from 'next/navigation';
// import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { zodResolver } from '@hookform/resolvers/zod';
import { OperationModeTemporary, PublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { format, parseISO } from 'date-fns';
import { DimmingPeriodRow } from '../../standard/components/DimmingPeriodRow';
import { FormActions } from '~/components/form/FormActions';
import { ROUTES } from '~/configs/routes';
import dynamic from 'next/dynamic';
const TemporaryMap = dynamic(() => import('./TemporaryMap'), { ssr: false });

interface TemporaryFormProps {
  temporary?: OperationModeTemporary;
  lightingPoints: PublicLightingPoint[];
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export default function TemporaryModuleForm({
  temporary,
  lightingPoints,
  schema,
  readOnly = false,
}: TemporaryFormProps) {
  // const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // const { showError, showSuccess } = useMessageDialog();

  const [multipleModules, setMultipleModules] = useState<PublicLightingPoint[]>([]);
  // Function modes Options
  const functionModeOptions = [
    { id: 'P', name: 'Configurar dimerização' },
    { id: 'L', name: 'Ligar' },
    { id: 'D', name: 'Desligar' },
  ];

  // Defina as colunas para o DataTable
  const columns: Column<PublicLightingPoint>[] = [
    {
      key: 'tag',
      header: 'Etiquetas dos pontos IP',
      render: (item) => `#${item.tag}`,
    },
  ];

  const form = useForm<OperationModeTemporary>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: '',
      functioning_mode: '',
      date_turn_on: '',
      date_turn_off: '',
      time_turn_on: '',
      time_turn_off: '',
      dimming_periods: [],
      selected_module_ids: [],
      remote_management_modules_public_lighting_points: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'dimming_periods',
  });

  async function onSubmit(values: OperationModeTemporary) {
    console.log('salvar');
    if (readOnly) {
      return;
    }

    startTransition(async () => {
      console.log('teste', values, lightingPoints);
      // let result = null;
      // let successMessage = '';
      // if (telemanagement) {
      //   result = await updateTelemanagementAction(telemanagement.id!, values);
      //   successMessage = `Configuração de Telegestão foi atualizada com sucesso!`;
      // } else {
      //   result = await storeTelemanagementAction(values);
      //   successMessage = `Configuração de Telegestão cadastrada com sucesso!`;
      // }

      // const msg = [] as string[];

      // if (!result.success) {
      //   msg.push(result.error || 'Ocorreu um erro desconhecido.');
      //   showError('Erro', msg);
      //   return;
      // }

      // msg.push(result.message || successMessage);
      // showSuccess('Sucesso', msg);

      // router.push(ROUTES.PARAMETERS_TELEMANAGEMENT);
    });
  }

  useEffect(() => {
    if (temporary) {
      form.reset({
        description: temporary.description,
        functioning_mode: temporary.functioning_mode,
        date_turn_on: format(parseISO(temporary.date_turn_on), 'yyyy-MM-dd'),
        date_turn_off: format(parseISO(temporary.date_turn_off), 'yyyy-MM-dd'),
        time_turn_on: temporary.time_turn_on.slice(0, 5),
        time_turn_off: temporary.time_turn_off.slice(0, 5),
        dimming_periods: temporary.dimming_periods,
      });

      if (lightingPoints) {
        const multiples = lightingPoints.filter(
          (point) => point.remote_management_module.length > 1,
        );
        setMultipleModules(multiples);
      }
    }
  }, [temporary, lightingPoints, form]);

  return (
    <Form {...form}>
      <form onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}>
        <div className="grid-row">
          <div className="col-span-12">
            <div className="grid-row">
              {/* Coluna para o mapa */}
              <div className="col-span-12 md:col-span-9 xl:col-span-10">
                <div className="font-semibold">Pontos IP selecionados</div>
                <div className="p-2 h-[600px]">
                  {!lightingPoints.length && <TemporaryMap lightingPoints={lightingPoints} />}
                </div>
              </div>

              <div className="col-span-12  md:col-span-3 xl:col-span-2">
                <div className="py-2">
                  <div className="h-[600px] overflow-y-auto">
                    <DataTable<PublicLightingPoint>
                      columns={columns}
                      data={lightingPoints}
                      noDataMessage="Nenhum ponto selecionado."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pontos IP com múltiplas luminárias remote_management_modules_public_lighting_points */}
          {!!multipleModules.length && (
            <div className="col-span-12">
              <Controller
                control={form.control}
                name="selected_module_ids"
                render={({ field }) => (
                  <LuminariesTable<PublicLightingPoint>
                    data={multipleModules}
                    noDataMessage="Nenhum ponto selecionado"
                    readOnly={readOnly}
                    selectedModules={new Set(field.value || [])}
                    onSelectionChange={(newSelectedModuleIdsArray) => {
                      field.onChange(newSelectedModuleIdsArray);
                    }}
                  />
                )}
              />
              {form.formState.errors.selected_module_ids && (
                <p className="text-[0.8rem] font-medium text-destructive mt-1">
                  {form.formState.errors.selected_module_ids.message}
                </p>
              )}

              <div className="p-2 mt-3 border-b-2">
                <span className="font-bold text-red-500 text-sm">Atenção: </span>Quando o usuário
                não configurar direções, o sistema apresenta o código do módulo (mac) vinculado ao
                ponto ip.
              </div>
            </div>
          )}

          {/* Formulário */}
          <div className="col-span-12">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-9">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="description" className="font-semibold">
                        Descrição do modo de operação *
                      </Label>
                      <FormControl>
                        <Input
                          id="description"
                          placeholder="Digite a descrição"
                          disabled={readOnly}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-3">
                <FormField
                  control={form.control}
                  name="functioning_mode"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="functioning_mode">Modo de funcionamento*</Label>
                      <FormControl>
                        <Select
                          onValueChange={(val: string) => field.onChange(val)}
                          value={String(field.value)}
                          disabled={readOnly}
                        >
                          <SelectTrigger id="functioning_mode" className="mt-2 w-full">
                            <SelectValue placeholder="Selecione o modo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Modo de operação</SelectLabel>
                              {functionModeOptions.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>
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

              <div className="p-2 mt-3 border-b-2 col-span-12 font-semibold">
                Configuração de data e do horário de funcionamento temporário das luminárias
              </div>
              <div className="col-span-12 flex gap-4">
                <FormField
                  control={form.control}
                  name="date_turn_on"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="date_turn_on" className="font-semibold text-nowrap">
                        Data Início *
                      </Label>
                      <FormControl>
                        <Input
                          id="date_turn_on"
                          placeholder="Data"
                          disabled={readOnly}
                          type="date"
                          className="w-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="time_turn_on"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="time_turn_on" className="font-semibold">
                        Hora *
                      </Label>
                      <FormControl>
                        <Input
                          id="time_turn_on"
                          placeholder="Data"
                          disabled={readOnly}
                          type="time"
                          className="w-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 flex gap-4">
                <FormField
                  control={form.control}
                  name="date_turn_off"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="date_turn_off" className="font-semibold">
                        Data Final *
                      </Label>
                      <FormControl>
                        <Input
                          id="date_turn_off"
                          placeholder="Data"
                          disabled={readOnly}
                          type="date"
                          className="w-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="time_turn_off"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="time_turn_off" className="font-semibold">
                        Hora *
                      </Label>
                      <FormControl>
                        <Input
                          id="time_turn_off"
                          placeholder="Data"
                          disabled={readOnly}
                          type="time"
                          className="w-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12">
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
                      disabled={readOnly}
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
                              disabled={readOnly}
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
              </div>
            </div>
          </div>
        </div>

        <FormActions
          readOnly={readOnly}
          isPending={isPending}
          cancelHref={ROUTES.OPERATION_MODES_TEMPORARY}
          backHref={ROUTES.OPERATION_MODES_TEMPORARY}
          editHref={ROUTES.OPERATION_MODES_TEMPORARY_EDIT(temporary?.id ?? 0)}
        />
        {isPending && <LoadingSpinner className="mx-auto" />}
      </form>
    </Form>
  );
}
