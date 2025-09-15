import { useCallback } from 'react';
import { cancelCommand, clearCommandStatus } from '~/app/actions/command';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { downloadFile } from '~/misc/download-file';

interface CommandHandlers {
  handleCancelCommand: () => Promise<void>;
  handleClearCommand: () => Promise<void>;
  handleDownload: () => Promise<void>;
}

export const useCommandHandlers = (): CommandHandlers => {
  const { showError, showSuccess } = useMessageDialog();

  const handleCancelCommand = useCallback(async () => {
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
  }, [showError, showSuccess]);

  const handleClearCommand = useCallback(async () => {
    try {
      const response = await clearCommandStatus();
      if (!response.success) {
        throw new Error(response.error);
      }
      showSuccess('Sucesso', ['Status foi limpado com sucesso.']);
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.location.replace(ROUTES.MAP);
        }
      }, 1000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showError('Erro ao enviar o comando', [errorMessage], 3000);
    }
  }, [showError, showSuccess]);

  const handleDownload = useCallback(async () => {
    await downloadFile('/commands/export-failures', {
      type: 'xlsx',
      filename: 'Direção da luminária.xlsx',
      onError: (error) => {
        showError('Erro', [`Falha no download: ${error.message}`]);
      },
    });
  }, [showError]);

  return {
    handleCancelCommand,
    handleClearCommand,
    handleDownload,
  };
};
