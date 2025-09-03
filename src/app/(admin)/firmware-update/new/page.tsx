'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import PageLayout from '~/components/layout/PageLayout';
import Modal from '~/components/Modal';
import {
  Button,
  Card,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
} from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { FirmwareUpdateFormData, firmwareUpdateFormSchema } from '~/validations/firmware';

const FirmwareNewUpdatePage = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const form = useForm<FirmwareUpdateFormData>({
    resolver: zodResolver(firmwareUpdateFormSchema),
    defaultValues: {
      file: undefined,
      total_telemanagement_modules: undefined,
      updated_telemanagement_modules: undefined,
      outdated_telemanagement_modules: undefined,
      observation: '',
    },
  });

  const onSubmit = async (data: FirmwareUpdateFormData) => {
    startTransition(async () => {
      console.log(data);
    });
  };

  const handleSaveClick = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    setShowConfirmModal(true);
  };

  const handleConfirmSave = () => {
    const data = form.getValues();
    setShowConfirmModal(false);
    onSubmit(data);
  };

  return (
    <PageLayout routeKey={ROUTES.FIRMWARE_UPDATE_NEW} title="Atualização geral de Firmware">
      <Card className="component-card">
        <Form {...form}>
          <form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="file">Arquivo de firmware</Label>
                    <FormControl>
                      <Input id="file" type="text" placeholder="Arquivo de firmware" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="observation">Observação</Label>
                    <FormControl>
                      <Input id="observation" type="text" placeholder="Obervação" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="total_telemanagement_modules"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="total_telemanagement_modules">
                      Total de módulos de telegestão
                    </Label>
                    <FormControl>
                      <Input
                        id="total_telemanagement_modules"
                        type="number"
                        placeholder="Total de módulos de telegestão"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="updated_telemanagement_modules"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="updated_telemanagement_modules">
                      Módulos de telegestão atualizados
                    </Label>
                    <FormControl>
                      <Input
                        id="updated_telemanagement_modules"
                        type="number"
                        placeholder="Módulos de telegestão atualizados"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="outdated_telemanagement_modules"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="outdated_telemanagement_modules">
                      Módulos de telegestão desatualizados
                    </Label>
                    <FormControl>
                      <Input
                        id="outdated_telemanagement_modules"
                        type="number"
                        placeholder="Módulos de telegestão desatualizados"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outlineGreen"
                onClick={() => router.push(ROUTES.FIRMWARE_UPDATE)}
              >
                Cancelar
              </Button>

              <Button
                type="button"
                variant="default"
                onClick={handleSaveClick}
                disabled={isPending}
              >
                Salvar
              </Button>
            </div>
          </form>
        </Form>
      </Card>

      <Modal
        open={showConfirmModal}
        title="Atenção"
        size="md"
        onClose={() => setShowConfirmModal(false)}
        footer={
          <div className="flex gap-4">
            <Button variant="outlineGreen" onClick={() => setShowConfirmModal(false)}>
              Não
            </Button>
            <Button variant="default" onClick={handleConfirmSave} disabled={isPending}>
              Sim, avançar e atualizar!
            </Button>
          </div>
        }
      >
        <>
          <p>
            Ao salvar a Atualização de Firmware o processo de atualização será iniciado
            imediatamente.
          </p>
          <p className="font-semibold">Deseja realmente prosseguir com a atualização?</p>
        </>
      </Modal>
    </PageLayout>
  );
};

export default FirmwareNewUpdatePage;
