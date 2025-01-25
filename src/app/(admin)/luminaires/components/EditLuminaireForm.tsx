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
  Textarea,
} from '@/components/ui';

import { ROUTES } from '~/configs/routes';
import { updateAction as updateComponentAction } from '~/app/actions/luminaires';
import { updateSchema } from '~/validations/luminaires';
import { EditLuminaireFormProps } from '~/interfaces/luminaires';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import ColorPickerField from '../../../../components/form/ColorPickerField';
import NumericInputField from '../../../../components/form/NumericInputField';
import { StatusToggleField } from '../../../../components/form/StatusToggleField';

type FormValues = z.infer<typeof updateSchema>;

export function EditLuminaireForm({ luminaire, read_only = false }: EditLuminaireFormProps) {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      ...luminaire,
      status: luminaire.status === 1 ? 1 : 0,
    },
  });

  async function onSubmit(values: FormValues) {
    if (read_only) {
      return; // Se estiver em modo leitura, não submete
    }

    startTransition(async () => {
      const result = await updateComponentAction(luminaire.id, {
        model: values.model,
        minimum_input_voltage: values.minimum_input_voltage,
        maximum_input_voltage: values.maximum_input_voltage,
        minimum_input_current: values.minimum_input_current,
        maximum_input_current: values.maximum_input_current,
        potency: values.potency,
        representative_color: values.representative_color,
        additional_information: values.additional_information,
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

      router.push(ROUTES.LUMINAIRES);
    });
  }

  return (
    <Card className="p-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="model">Modelo*</Label>
                  <FormControl>
                    <Input
                      id="model"
                      placeholder="Digite o modelo da luminária"
                      {...field}
                      disabled={isPending || read_only}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2">
              <div>
                <Label>Tensão de Entrada (V)*</Label>

                <div className="grid grid-cols-3 ">
                  <NumericInputField
                    control={form.control}
                    name="minimum_input_voltage"
                    placeholder="Min."
                    disabled={isPending || read_only}
                  />
                  <NumericInputField
                    control={form.control}
                    name="maximum_input_voltage"
                    placeholder="Max."
                    disabled={isPending || read_only}
                  />
                  <div></div>
                </div>
              </div>

              <div>
                <Label>Corrente de Entrada (mA)*</Label>
                <div className="grid grid-cols-3">
                  <NumericInputField
                    control={form.control}
                    name="minimum_input_current"
                    placeholder="Min."
                    disabled={isPending || read_only}
                  />
                  <NumericInputField
                    control={form.control}
                    name="maximum_input_current"
                    placeholder="Max."
                    disabled={isPending || read_only}
                  />
                  <div></div>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="additional_information"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="additional_information">Informações Complementares</Label>
                  <FormControl>
                    <Textarea
                      className="min-h-[368px]"
                      id="additional_information"
                      {...field}
                      disabled={isPending || read_only}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <div className="grid grid-cols-3 items-start min-h-[112px]">
                <NumericInputField
                  control={form.control}
                  name="potency"
                  label="Potência (W)*"
                  placeholder="Min."
                  disabled={isPending || read_only}
                />

                <Label className="leading-6">
                  <Label className="font-bold text-red-600">ATENÇÃO: </Label>
                  Os valores a serem informados devem ser os indicados na ficha técnica do
                  fabricante.
                </Label>
                <div></div>
              </div>
              {!read_only && (
                <ColorPickerField
                  control={form.control}
                  name="representative_color"
                  label="Cor para aparecer no mapa*"
                />
              )}
              {read_only && (
                <div>
                  <Label>Cor para aparecer no mapa*</Label>
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: luminaire.representative_color }}
                  />
                </div>
              )}
            </div>

            {/* Status - Ativo/Inativo */}
            <StatusToggleField
              control={form.control}
              name="status"
              readOnly={read_only}
              isPending={isPending}
            />
          </div>

          {read_only && (
            <div className="flex justify-end space-x-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.LUMINAIRES_EDIT(luminaire.id))}
                disabled={isPending}
              >
                Editar
              </Button>
              <Button
                className="bg-green-600 text-white"
                variant="outline"
                type="button"
                onClick={() => router.push(ROUTES.LUMINAIRES)}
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
                onClick={() => router.push(ROUTES.LUMINAIRES)}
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
