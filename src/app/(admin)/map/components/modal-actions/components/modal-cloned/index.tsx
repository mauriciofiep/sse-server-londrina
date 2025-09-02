import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { usePublicLightingPoint } from '~/app/(admin)/public-lighting-points/contexts/public-lighting-point-context';
import { cloneLightingPointAction } from '~/app/actions/map';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

export const ModalClonedPoint = ({
  show,
  setShow,
  onMapRefresh,
  onCloseMainModal,
}: {
  show: boolean;
  setShow: (data: boolean) => void;
  onMapRefresh?: () => void;
  onCloseMainModal?: () => void;
}) => {
  const router = useRouter();
  const { point } = usePublicLightingPoint();
  const { showSuccess, showError } = useMessageDialog();

  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async () => {
    if (!point) return;

    setIsPending(true);
    try {
      const response = await cloneLightingPointAction(point.id);
      if (!response.success) {
        throw new Error('Não foi possivel clonar o ponto');
      }

      showSuccess('Sucesso', ['Ponto clonado com sucesso']);
      setShow(false);
      if (onCloseMainModal) {
        onCloseMainModal();
      }
      if (onMapRefresh) {
        onMapRefresh();
      }
      router.push(ROUTES.MAP);
    } catch {
      showError('Error', ['Não foi possivel clonar o ponto. Tente novamente.']);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal
      open={show}
      onClose={() => setShow(false)}
      title={'Clonar ponto'}
      size="md"
      footer={
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setShow(false)}>
            Cancelar
          </Button>

          <Button type="button" onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Clonando...' : 'Clonar'}
          </Button>
        </div>
      }
    >
      Tem certeza que deseja clonar este ponto?
    </Modal>
  );
};
