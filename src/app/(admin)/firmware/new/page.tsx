'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { storeFirmware } from '~/app/actions/firmware';
import Modal from '~/components/Modal';
import PageLayout from '~/components/layout/PageLayout';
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
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { useChecksumCalculator } from '~/hooks/use-checksum-calculator';
import { FirmwareFormData, firmwareFormSchema } from '~/validations/firmware';

const NewFirmwarePage = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { showError, showSuccess } = useMessageDialog();

  const { calculateChecksum, isCalculating, error } = useChecksumCalculator();

  const form = useForm<FirmwareFormData>({
    resolver: zodResolver(firmwareFormSchema),
    defaultValues: {
      file: undefined,
      checksum: '',
      observation: '',
      version: '',
    },
    mode: 'onChange',
  });

  const handleFileChange = async (file: File | undefined) => {
    if (!file) {
      form.setValue('checksum', '');
      return;
    }

    // Validar extensão do arquivo
    const fileExtension = file.name.toLowerCase().split('.').pop();
    if (fileExtension !== 'gbl') {
      form.setError('file', {
        type: 'manual',
        message: 'Apenas arquivos com extensão .gbl são permitidos',
      });
      form.setValue('checksum', '');
      return;
    }

    // Limpar erro anterior se existir
    form.clearErrors('file');
    form.clearErrors('checksum');
    form.setValue('file', file);

    // Calcular checksum automaticamente
    const result = await calculateChecksum(file);
    if (result) {
      // Usar reflected_big_endian como padrão (ajustar conforme necessário)
      form.setValue('checksum', result.reflected_big_endian);
    }
  };

  const onSubmit = async (data: FirmwareFormData) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('file', data.file);
      formData.append('checksum', data.checksum);
      formData.append('version', data.version);

      if (data.observation) {
        formData.append('observation', data.observation);
      }

      const response = await storeFirmware(formData);

      if (!response.success) {
        showError('Erro', ['O Cadastro não pode ser finalizado']);
        return;
      }
      showSuccess('Sucesso', ['cadastro realizado com sucesso']);

      router.push(ROUTES.FIRMWARE);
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
    <PageLayout routeKey={ROUTES.FIRMWARE_NEW} title="Cadastrar arquivo de Firmware">
      <Card className="component-card">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="file"
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <Label htmlFor="file">Arquivo*</Label>
                    <FormControl>
                      <Input
                        id="file"
                        type="file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file);
                          handleFileChange(file);
                        }}
                        accept=".gbl"
                        disabled={isCalculating}
                        {...field}
                        className="file:bg-green-600 file:text-white p-0 file:h-full file:font-semibold cursor-pointer"
                      />
                    </FormControl>
                    {isCalculating && (
                      <p className="text-sm text-blue-600">Calculando checksum...</p>
                    )}
                    {error && <p className="text-sm text-red-600">Erro: {error}</p>}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="checksum"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="checksum">Checksum*</Label>
                    <FormControl>
                      <Input
                        id="checksum"
                        type="text"
                        placeholder="Digite o checksum"
                        {...field}
                        readOnly
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="version"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="version">Versão*</Label>
                    <FormControl>
                      <Input id="version" type="text" placeholder="Digite a versão" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observation"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="observation">Observação</Label>
                    <FormControl>
                      <Input id="observation" type="text" placeholder="Obeservações" {...field} />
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
                onClick={() => router.push(ROUTES.FIRMWARE)}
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
              Sim, Salvar!
            </Button>
          </div>
        }
      >
        <>
          <p>Após o cadastro, estas informações não poderão ser alteradas.</p>
          <p>Deseja salvar?</p>
        </>
      </Modal>
    </PageLayout>
  );
};

export default NewFirmwarePage;
