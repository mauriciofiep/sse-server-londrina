'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createSchema } from '~/validations/luminaires';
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
import NumericInputField from '@/components/form/NumericInputField';

import { ROUTES } from '~/configs/routes';
import { storeAction } from '~/app/actions/luminaires';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import ColorPickerField from '../../../../components/form/ColorPickerField';

type FormValues = z.infer<typeof createSchema>;

export function NewLuminaireForm() {
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      model: '',
      additional_information: '',
    },
  });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await storeAction(values);

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');

        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Cadastrado com sucesso!');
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
                    <Input id="model" placeholder="Digite o modelo da luminária" {...field} />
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
                    disabled={isPending}
                  />
                  <NumericInputField
                    control={form.control}
                    name="maximum_input_voltage"
                    placeholder="Max."
                    disabled={isPending}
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
                    disabled={isPending}
                  />
                  <NumericInputField
                    control={form.control}
                    name="maximum_input_current"
                    placeholder="Max."
                    disabled={isPending}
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
                    <Textarea className="min-h-[368px]" id="additional_information" {...field} />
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
                  disabled={isPending}
                />

                <Label className="leading-6">
                  <Label className="font-bold text-red-600">ATENÇÃO: </Label>
                  Os valores a serem informados devem ser os indicados na ficha técnica do
                  fabricante.
                </Label>
                <div></div>
              </div>
              <ColorPickerField
                control={form.control}
                name="representative_color"
                label="Cor para aparecer no mapa*"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-8">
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

          {isPending && <LoadingSpinner className="mx-auto" />}
        </form>
      </Form>
    </Card>
  );
}
