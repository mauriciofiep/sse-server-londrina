import { FC } from 'react';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import StatusCard from './components/status-card';
import { useCommandButtonStates } from './hooks/use-command-button-states';
import { useCommandHandlers } from './hooks/use-command-handlers';
import { useCommandPolling } from './hooks/use-command-polling';
import { useLatestCommandsByPoint } from './hooks/use-latest-commands-by-point';
import { ModalStatusCommandProps } from './types';

const ModalStatusCommand: FC<ModalStatusCommandProps> = ({
  show,
  status: initialStatus = [],
  setShow,
}) => {
  const { status, isPolling } = useCommandPolling(show, initialStatus);
  const { shouldShowCancelButton, shouldShowClearButton, shouldShowDownloadButton } =
    useCommandButtonStates(status);
  const { handleCancelCommand, handleClearCommand, handleDownload } = useCommandHandlers();
  const data = useLatestCommandsByPoint(status);

  return (
    <Modal
      open={show}
      title="Execução de comandos"
      size="full"
      onClose={() => setShow(false)}
      footer={
        <div className="flex gap-4">
          <Button
            variant="outlineGreen"
            onClick={handleDownload}
            disabled={!shouldShowDownloadButton || isPolling}
          >
            Gerar relatório de erros
          </Button>

          {shouldShowClearButton && (
            <Button variant="default" onClick={handleClearCommand}>
              Limpar status
            </Button>
          )}

          {shouldShowCancelButton && (
            <Button variant="destructive" onClick={handleCancelCommand}>
              Cancelar Operação
            </Button>
          )}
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
