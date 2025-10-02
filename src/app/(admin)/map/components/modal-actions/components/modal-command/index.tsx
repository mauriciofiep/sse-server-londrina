import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { sendCommand, showCommandStatus } from '~/app/actions/command';
import { showTemporaryPublicLightingPointsAction } from '~/app/actions/operation-modes-temporary';
import Modal from '~/components/Modal';
import { Input } from '~/components/ui';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { CommandStatus } from '~/interfaces/commands';
import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { CommandSendFormData, commandsSendFormSchema } from '~/validations/commands';
import { Commands } from './components/command';
import ModalConfirmPassword from './components/modal-confirm-password';
import ModalStatusCommand from './components/modal-status-command';
import { ModulesTable } from './components/modules-table';

export const ModalCommand = ({
  show,
  pointIds,
  status,
  setShow,
}: {
  show: boolean;
  pointIds: number[];
  status: CommandStatus[];
  setShow: (data: boolean) => void;
}) => {
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showModalStatusCommand, setShowModalStatusCommand] = useState(false);
  const [commandStatus, setCommandStatus] = useState<CommandStatus[]>([]);
  const [points, setPoints] = useState<TemporaryPublicLightingPoint[]>([]);
  const [singleModuleIds, setSingleModuleIds] = useState<number[]>([]);
  const [multipleModules, setMultipleModules] = useState<TemporaryPublicLightingPoint[]>([]);

  // Ref para rastrear se os dados já foram carregados
  const loadedPointIdsRef = useRef<string>('');
  const hasLoadedRef = useRef(false);

  const form = useForm<CommandSendFormData>({
    resolver: zodResolver(commandsSendFormSchema),
    defaultValues: {
      remote_management_module: [],
      password: '',
      action: undefined,
      tr: undefined,
    },
  });

  const handleSaveClick = async () => {
    const payload = form.getValues();

    form.setValue('remote_management_module', [
      ...payload.remote_management_module,
      ...singleModuleIds,
    ]);

    setShowConfirmModal(true);
  };

  const handleSubmit = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      setShowConfirmModal(false);
      return;
    }
    onSubmit();
  };

  const onSubmit = async () => {
    const payload = form.getValues();
    startTransition(async () => {
      try {
        const response = await sendCommand(payload);

        if (!response.success) {
          if (response.errors) {
            setFormErrorsFromApi(response.errors, form.setError);
            return;
          }
          throw new Error(response.error);
        }

        showSuccess('Sucesso', ['Comando enviado com sucesso!'], 1000);
        setShowConfirmModal(false);
        setShow(false);

        const responseStatus = await showCommandStatus();
        setCommandStatus(responseStatus?.data?.commands ?? []);

        // Aguarda um pouco para a modal de sucesso aparecer, depois abre o status
        setTimeout(() => {
          setShowModalStatusCommand(true);
        }, 1100);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        showError('Erro ao enviar o comando', [errorMessage]);
      }
    });
  };

  useEffect(() => {
    // Se não está aberta, resetar o estado de carregamento
    if (!show) {
      hasLoadedRef.current = false;
      loadedPointIdsRef.current = '';
      return;
    }

    // Se há status de comando, exibir modal de status
    if (!!status.length) {
      setCommandStatus(status);
      setShowModalStatusCommand(true);
      return;
    }

    // Criar uma chave única dos pointIds para comparação
    const currentPointIdsKey = pointIds.sort().join(',');

    // Evitar re-fetch se já carregou os mesmos pontos
    if (hasLoadedRef.current && loadedPointIdsRef.current === currentPointIdsKey) {
      return;
    }

    // Marcar como carregado
    hasLoadedRef.current = true;
    loadedPointIdsRef.current = currentPointIdsKey;

    startTransition(async () => {
      try {
        const response = await showTemporaryPublicLightingPointsAction(pointIds);
        if (response.success && response.data) {
          const allWithoutModules = response.data.every(
            (point) => point.remote_management_modules.length === 0,
          );

          // Validação: Se nenhum ponto possui módulos
          if (allWithoutModules) {
            showError('Aviso', [
              'Nenhum dos pontos selecionados possui módulos de telegestão vinculados.',
              'Comandos não podem ser enviados para esses pontos.',
            ]);
            setShow(false);
            return;
          }

          const singleModulePoints = response.data.filter(
            (point) => point.remote_management_modules.length === 1,
          ) as TemporaryPublicLightingPoint[];

          const multiples = response.data.filter(
            (point) => point.remote_management_modules.length > 1,
          ) as TemporaryPublicLightingPoint[];

          setPoints(response.data as TemporaryPublicLightingPoint[]);
          setMultipleModules(multiples);
          setSingleModuleIds(
            singleModulePoints.map(
              (point) => point.remote_management_modules[0].remote_management_module_id,
            ),
          );
        } else {
          showError('Erro', ['Erro ao buscar dados dos pontos.']);
          setShow(false);
        }
      } catch (error) {
        console.error(error);
        const errorMessage = error instanceof Error ? error.message : 'Erro ao buscar os pontos.';
        showError('Erro', [errorMessage]);
        setShow(false);
      }
    });
  }, [show, pointIds, status, showError, setShow]);

  return (
    <>
      <Modal
        open={show}
        onClose={() => setShow(false)}
        title={'Comandos do(s) Ponto(s) IP'}
        size="xl"
      >
        <div className="h-[80vh] flex flex-col">
          {/* Pontos ips com apenas um modulo */}
          <div className="flex-shrink-0 mb-6">
            <h3 className="text-base font-semibold py-1 mb-4">Pontos IP selecionados</h3>
            <div className="text-sm text-gray-600 mb-2">Etiqueta do Ponto IP</div>
            <div className="grid grid-cols-5 gap-3 max-h-[200px] overflow-y-auto p-2 border rounded">
              {points.map((point) => (
                <Input
                  key={`input-${point.id}`}
                  type="text"
                  readOnly
                  value={point.tag}
                  className={`text-center text-sm ${form.formState.errors.remote_management_module && 'bg-red-100 border-red-400'}`}
                />
              ))}
            </div>
            {form.formState.errors.remote_management_module && (
              <small className="text-danger font-semibold">
                {form.formState.errors.remote_management_module.message}
              </small>
            )}
          </div>

          {!!multipleModules.length && (
            <div className="flex-shrink-0 mb-6">
              <h3 className="text-base font-semibold py-1 mb-4">
                Pontos IP com mútipĺas luminarias
              </h3>
              <Controller
                control={form.control}
                name="remote_management_module"
                render={({ field }) => (
                  <ModulesTable<TemporaryPublicLightingPoint>
                    data={multipleModules}
                    noDataMessage="Nenhum ponto selecionado"
                    selectedModules={new Set(field.value || [])}
                    onSelectionChange={(remote_management_module) => {
                      field.onChange(remote_management_module);
                    }}
                    showTitle={false}
                    readOnly={isPending}
                    error={``}
                  />
                )}
              />
            </div>
          )}
          <Commands onSubmit={handleSaveClick} formAction={form} isPending={isPending} />
        </div>
      </Modal>
      <ModalConfirmPassword
        show={showConfirmModal}
        setShow={setShowConfirmModal}
        onSubmit={handleSubmit}
        form={form}
        isPending={isPending}
      />

      <ModalStatusCommand
        show={showModalStatusCommand}
        setShow={setShowModalStatusCommand}
        status={commandStatus}
      />
    </>
  );
};
