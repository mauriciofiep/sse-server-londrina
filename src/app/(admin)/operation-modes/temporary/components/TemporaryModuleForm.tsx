'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { format, parseISO } from 'date-fns';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import {
  StoreTemporaryAction,
  updateTemporaryAction,
} from '~/app/actions/operation-modes-temporary';
import { Column, DataTable } from '~/components/DataTable';
import { FormActions } from '~/components/form/FormActions';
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { isProgrammedMode } from '~/constants/temporary-module';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import {
  OperationModeTemporary,
  OperationModeTemporaryForm,
  TemporaryPublicLightingPoint,
  UpdateModeTemporaryPayload,
} from '~/interfaces/operation-mode-temporary';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { DimmingPeriodRow } from '../../standard/components/DimmingPeriodRow';
import {
  getAllSingleModuleIds,
  getSelectedModuleIdsFromMultipleModules,
} from '../helpers/remote-management-selection-helpers';
import TemporaryModePointSelector from '../helpers/temporary-mode-point-selector';
import { LuminairesTable } from './luminaires-table';
const TemporaryMap = dynamic(() => import('./TemporaryMap'), { ssr: false });

interface TemporaryFormProps {
  temporary?: OperationModeTemporary;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export default function TemporaryModuleForm({
  temporary,
  schema,
  readOnly = false,
}: TemporaryFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const [multipleModules, setMultipleModules] = useState<TemporaryPublicLightingPoint[]>([]);

  // Function modes Options
  const functionModeOptions = [
    { id: 'P', name: 'Configurar dimerização' },
    { id: 'L', name: 'Ligar' },
    { id: 'D', name: 'Desligar' },
  ];

  // Defina as colunas para o DataTable
  const columns: Column<TemporaryPublicLightingPoint>[] = [
    {
      key: 'tag',
      header: 'Etiquetas dos pontos IP',
      render: (item) => item.tag,
    },
  ];

  const form = useForm<OperationModeTemporaryForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: '',
      functioning_mode: '',
      date_start: '',
      date_end: '',
      time_start: '',
      time_end: '',
      dimming_periods: [],
      confirm_dimming_mismatch: 0,
      selected_module_ids: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'dimming_periods',
  });

  const functioningMode = useWatch({
    control: form.control,
    name: 'functioning_mode',
  });

  async function onSubmit(values: OperationModeTemporaryForm) {
    if (readOnly || !temporary) {
      return;
    }

    startTransition(async () => {
      const { selected_module_ids, date_start, date_end, dimming_periods, ...rest } = values;

      /**
       * Obtém os IDs dos módulos de telegestão associados a pontos de
       * iluminação pública que possuem exatamente um módulo e que já estão
       * vinculados a algum modo de operação — esses módulos devem sempre
       * ser incluídos no envio.
       */
      const single_module_ids = getAllSingleModuleIds(temporary.public_lighting_points);

      const payload: UpdateModeTemporaryPayload = {
        ...rest,
        date_start: date_start ? new Date(date_start).toISOString().split('T')[0] : '',
        date_end: date_end ? new Date(date_end).toISOString().split('T')[0] : '',
        remote_management_modules_public_lighting_points: [
          ...single_module_ids,
          ...selected_module_ids,
        ],
        ...(dimming_periods?.length ? { dimming_periods } : {}),
      };

      let result = null;
      const successMessage = '';
      if (temporary.id !== 0) {
        result = await updateTemporaryAction(temporary.id, payload);
      } else {
        result = await StoreTemporaryAction(payload);
        if (result.success) {
          TemporaryModePointSelector.clear();
        }
      }

      const msg = [] as string[];

      if (!result?.success) {
        if (result.errors) {
          setFormErrorsFromApi(result.errors, form.setError);

          if (result.errors?.dimming_periods && result.errors?.confirm_dimming_mismatch) {
            showConfirmation(
              'Confirmação necessária',
              [String(result.errors.dimming_periods)],
              async () => {
                form.setValue('confirm_dimming_mismatch', 1);
                form.handleSubmit(onSubmit)();
              },
            );
            return;
          }
          showError('Erro', [result.error || 'Ocorreu um erro desconhecido.']);
        }

        return;
      }

      msg.push(result?.message || successMessage);
      showSuccess('Sucesso', msg);

      router.push(ROUTES.OPERATION_MODES_TEMPORARY);
    });
  }

  useEffect(() => {
    if (temporary) {
      if (!!temporary.public_lighting_points.length) {
        const multiples = temporary.public_lighting_points.filter(
          (point) => point.remote_management_modules.length > 1,
        );
        setMultipleModules(multiples);
      }

      const selected_module_ids: number[] = getSelectedModuleIdsFromMultipleModules(
        temporary.public_lighting_points,
      );
      const resetData = {
        description: temporary.description,
        functioning_mode: temporary.functioning_mode,
        date_start: temporary.date_start
          ? format(parseISO(temporary.date_start), 'yyyy-MM-dd')
          : '',
        date_end: temporary.date_end ? format(parseISO(temporary.date_end), 'yyyy-MM-dd') : '',
        time_start: temporary.time_start ? temporary.time_start.slice(0, 5) : '',
        time_end: temporary.time_end ? temporary.time_end.slice(0, 5) : '',
        dimming_periods: temporary.dimming_periods,
        selected_module_ids,
      };
      const timer = setTimeout(() => {
        form.reset(resetData);
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [temporary, form]);

  return (
    <Form {...form}>
      <form onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}>
        <div className="grid-row">
          <div className="col-span-12">
            <div className="grid-row">
              {/* Coluna para o mapa */}
              <div className="col-span-12 md:col-span-9 xl:col-span-10">
                <div className="font-semibold">Pontos IP selecionados</div>
                <div className="p-2 h-[600px] ">
                  {temporary && temporary.public_lighting_points.length > 0 && (
                    <TemporaryMap lightingPoints={temporary?.public_lighting_points} />
                  )}
                </div>
              </div>

              <div className="col-span-12  md:col-span-3 xl:col-span-2">
                <div className="py-2">
                  <div className="h-[600px] overflow-y-auto">
                    <DataTable<TemporaryPublicLightingPoint>
                      columns={columns}
                      data={temporary?.public_lighting_points ?? []}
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
                  <LuminairesTable<TemporaryPublicLightingPoint>
                    data={multipleModules}
                    noDataMessage="Nenhum ponto selecionado"
                    readOnly={readOnly}
                    selectedModules={new Set(field.value || [])}
                    onSelectionChange={(newSelectedModuleIdsArray) => {
                      field.onChange(newSelectedModuleIdsArray);
                    }}
                    error={form?.formState?.errors?.selected_module_ids?.message}
                  />
                )}
              />

              <div className="p-2 mt-3 border-b-2" />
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
              <div className="col-span-12">
                <Table className="w-[300px]">
                  <TableHeader>
                    <TableRow className="border-none">
                      <TableHead className="w-20"></TableHead>
                      <TableHead className="w-40"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="border-none hover:bg-transparent">
                      <TableCell className="align-top p-1">
                        <FormField
                          control={form.control}
                          name="date_start"
                          render={({ field }) => (
                            <FormItem>
                              <Label htmlFor="date_start" className="font-semibold text-nowrap">
                                Data Início *
                              </Label>
                              <FormControl>
                                <Input
                                  id="date_start"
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
                      </TableCell>
                      <TableCell className="align-top p-1">
                        <FormField
                          control={form.control}
                          name="time_start"
                          render={({ field }) => (
                            <FormItem>
                              <Label htmlFor="time_start" className="font-semibold">
                                Hora *
                              </Label>
                              <FormControl>
                                <Input
                                  id="time_start"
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
                      </TableCell>
                    </TableRow>

                    <TableRow className="border-none hover:bg-transparent">
                      <TableCell className="align-top p-1">
                        <FormField
                          control={form.control}
                          name="date_end"
                          render={({ field }) => (
                            <FormItem>
                              <Label htmlFor="date_end" className="font-semibold">
                                Data Final *
                              </Label>
                              <FormControl>
                                <Input
                                  id="date_end"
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
                      </TableCell>
                      <TableCell className="align-top p-1">
                        <FormField
                          control={form.control}
                          name="time_end"
                          render={({ field }) => (
                            <FormItem>
                              <Label htmlFor="time_end" className="font-semibold">
                                Hora *
                              </Label>
                              <FormControl>
                                <Input
                                  id="time_end"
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
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {isProgrammedMode(functioningMode) && (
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
                        disabled={readOnly || fields.length === 4}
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
              )}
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
