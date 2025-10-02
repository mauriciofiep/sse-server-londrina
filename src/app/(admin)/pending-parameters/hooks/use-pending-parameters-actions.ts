import { useCallback, useMemo } from 'react';
import { deletePendingParameters, resendPendingParameters } from '~/app/actions/pending-parameters';
import { PendingParameterStatus } from '~/constants/pending-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { PendingParametersProps } from '~/interfaces/pending-parameters';

interface UsePendingParametersActionsProps {
  selected: number[];
  parameters: PendingParametersProps[];
  isSelectionEmpty: boolean;
  onSuccess?: () => void; // Callback para refresh/clear selection
}

export function usePendingParametersActions({
  selected,
  parameters,
  isSelectionEmpty,
  onSuccess,
}: UsePendingParametersActionsProps) {
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  // Função reutilizável para obter itens com erro (usada tanto para exclusão quanto reenvio)
  const getErrorItems = useCallback(() => {
    const selectedItems = parameters.filter((item) => selected.includes(item.id));
    const errorItems = selectedItems.filter(
      (item) => item.status === PendingParameterStatus.APPLICATION_ERROR,
    );
    return errorItems;
  }, [parameters, selected]);

  const resendState = useMemo(() => {
    const errorItems = getErrorItems();
    return {
      canResend: errorItems.length > 0,
      resendableCount: errorItems.length,
      isResendDisabled: isSelectionEmpty || errorItems.length === 0,
    };
  }, [getErrorItems, isSelectionEmpty]);

  const deleteState = useMemo(() => {
    const errorItems = getErrorItems();
    return {
      canDelete: errorItems.length > 0,
      deletableCount: errorItems.length,
      isDeleteDisabled: isSelectionEmpty || errorItems.length === 0,
    };
  }, [getErrorItems, isSelectionEmpty]);

  const handleDelete = useCallback(() => {
    const errorItems = getErrorItems();

    if (errorItems.length === 0) {
      showError('Aviso', [
        'Nenhum item selecionado pode ser excluído. Apenas itens com erro podem ser excluídos.',
      ]);
      return;
    }

    const itemText = errorItems.length === 1 ? 'item' : 'itens';
    const errorIds = errorItems.map((item) => item.id);

    showConfirmation(
      'Confirmar Exclusão',
      [`Você tem certeza que deseja excluir ${errorItems.length} ${itemText} com erro?`],
      async () => {
        try {
          const response = await deletePendingParameters(errorIds);

          if (!response.success) {
            throw new Error(response.error || 'Erro desconhecido');
          }

          showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);
          onSuccess?.();
        } catch (error) {
          const errorMessage = (error as Error)?.message || 'Não foi possível excluir os itens';
          showError('Erro', [errorMessage]);
        }
      },
    );
  }, [getErrorItems, showConfirmation, showError, showSuccess, onSuccess]);

  const handleResend = useCallback(() => {
    const errorItems = getErrorItems();

    if (errorItems.length === 0) {
      showError('Aviso', [
        'Nenhum item selecionado pode ser reenviado. Apenas itens com erro podem ser reenviados.',
      ]);
      return;
    }

    const itemText = errorItems.length === 1 ? 'item' : 'itens';
    const errorIds = errorItems.map((item) => item.id);

    showConfirmation(
      'Atenção: Confirmar Reenvio',
      [
        `Tem certeza que deseja prosseguir com o reenvio de atualização dos ${errorItems.length} ${itemText} parâmetros?`,
      ],
      async () => {
        try {
          const response = await resendPendingParameters(errorIds);

          if (!response.success) {
            throw new Error(response.error || 'Erro desconhecido');
          }

          showSuccess('Sucesso', ['Reenvio realizado com sucesso!']);
          onSuccess?.();
        } catch (error) {
          const errorMessage = (error as Error)?.message || 'Não foi possível reenviar os itens';
          showError('Erro', [errorMessage]);
        }
      },
    );
  }, [getErrorItems, showConfirmation, showError, showSuccess, onSuccess]);

  return {
    handleDelete,
    handleResend,
    resendState,
    deleteState,
  };
}
