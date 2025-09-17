import { useCallback } from 'react';
import { deletePendingParameters } from '~/app/actions/pending-parameters';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

interface UsePendingParametersActionsProps {
  selected: number[];
  isSelectionEmpty: boolean;
  onSuccess?: () => void; // Callback para refresh/clear selection
}

export function usePendingParametersActions({
  selected,
  isSelectionEmpty,
  onSuccess,
}: UsePendingParametersActionsProps) {
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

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
          console.error('Erro ao excluir item:', error);
          showError('Erro', ['Não foi possível excluir os itens']);
        }
      },
    );
  }, [isSelectionEmpty, selected, showConfirmation, showError, showSuccess, onSuccess]);

  return {
    handleDelete,
  };
}
