import { useEffect, useState } from 'react';
import { cancelCommand, clearCommandStatus } from '~/app/actions/command';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { CommandStatus } from '~/interfaces/commands';
import { getLatestCommandsByPoint } from '../../utils/get-latest-command-by-point';
import StatusCard from './components/status-card';

const ModalStatusCommand = ({
  show,
  status = [],
  setShow,
}: {
  show: boolean;
  status: CommandStatus[];
  setShow: (data: boolean) => void;
}) => {
  const { showError, showSuccess } = useMessageDialog();
  const [data, setData] = useState<Record<string, CommandStatus[]>>({});
  useEffect(() => {
    const respopnse = getLatestCommandsByPoint(status);
    setData(respopnse);
  }, [status]);

  const handleCancelCommand = async () => {
    try {
      const response = await cancelCommand();
      if (!response.success) {
        throw new Error(response.error);
      }
      showSuccess('Sucesso', ['Comando cancelado com sucesso']);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showError('Erro ao enviar o comando', [errorMessage], 3000);
    }
  };

  const handleClearCommand = async () => {
    try {
      const response = await clearCommandStatus();
      if (!response.success) {
        throw new Error(response.error);
      }
      showSuccess('Sucesso', ['Status foi limpado com sucesso']);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showError('Erro ao enviar o comando', [errorMessage], 3000);
    }
  };

  return (
    <Modal
      open={show}
      title="Execução de comandos"
      size="full"
      onClose={() => setShow(false)}
      footer={
        <div className="flex gap-4">
          <Button variant="outlineGreen" onClick={() => setShow(false)}>
            Gerar log de comandos
          </Button>

          <Button variant="default" onClick={handleClearCommand}>
            Limpar status
          </Button>

          <Button variant="destructive" onClick={handleCancelCommand}>
            Cancelar Operação
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-6 h-full">
        {Object.entries(data).map(([point, commands]) => {
          return (
            <div key={point} className="flex flex-col">
              <h3 className="font-bold mb-4 text-center bg-gray-100 p-2 rounded-t-lg">
                Ponto IP: {point}
              </h3>
              <div className="flex-1 space-y-3">
                {commands.map((command) => (
                  <StatusCard key={command.mac} command={command} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
};

export default ModalStatusCommand;
