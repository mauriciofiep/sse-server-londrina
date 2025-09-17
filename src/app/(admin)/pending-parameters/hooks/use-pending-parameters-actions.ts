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

  const getResendableItems = useCallback(() => {
    const selectedItems = parameters.filter((item) => selected.includes(item.id));
    const resendableItems = selectedItems.filter(
      (item) => item.status === PendingParameterStatus.APPLICATION_ERROR,
    );
    return resendableItems;
  }, [parameters, selected]);

  const resendState = useMemo(() => {
    const resendableItems = getResendableItems();
    return {
      canResend: resendableItems.length > 0,
      resendableCount: resendableItems.length,
      isResendDisabled: isSelectionEmpty || resendableItems.length === 0,
    };
  }, [getResendableItems, isSelectionEmpty]);

  const handleDelete = useCallback(() => {
    if (isSelectionEmpty) {
      showError('Aviso', ['Não foram selecionados itens para exclusão']);
      return;
    }

    const itemText = selected.length === 1 ? 'item' : 'itens';

    showConfirmation(
      'Confirmar Exclusão',
      [`Você tem certeza que deseja excluir ${selected.length} ${itemText}?`],
      async () => {
        try {
          const response = await deletePendingParameters(selected);

          if (!response.success) {
            throw new Error(response.error || 'Erro desconhecido');
          }

          showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);
          onSuccess?.(); // Callback para refresh e clear selection
        } catch (error) {
          const errorMessage = (error as Error)?.message || 'Não foi possível excluir os itens';
          showError('Erro', [errorMessage]);
        }
      },
    );
  }, [isSelectionEmpty, selected, showConfirmation, showError, showSuccess, onSuccess]);

  const handleResend = useCallback(() => {
    const resendableItems = getResendableItems();

    if (resendableItems.length === 0) {
      showError('Aviso', [
        `Nenhum item selecionado pode ser reenviado. Apenas itens com erro ${PendingParameterStatus.APPLICATION_ERROR} podem ser reenviados.`,
      ]);
      return;
    }

    const itemText = resendableItems.length === 1 ? 'item' : 'itens';
    const resendableIds = resendableItems.map((item) => item.id);

    showConfirmation(
      'Atenção: Confirmar Reenvio',
      [
        `Tem certeza que deseja proseguir com o reenvio de atualização dos ${resendableItems.length} ${itemText} parãmentros?`,
      ],
      async () => {
        try {
          const response = await resendPendingParameters(resendableIds);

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
  }, [getResendableItems, showConfirmation, showError, showSuccess, onSuccess]);

  return {
    handleDelete,
    handleResend,
    resendState,
  };
}
