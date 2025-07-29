import { useRouter } from 'next/navigation';
import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';

export const ModalActions = ({
  show,
  setShow,
  selectedPoints,
}: {
  show: boolean;
  selectedPoints: GeoJSON.Feature[] | null;
  setShow: (data: boolean) => void;
}) => {
  const router = useRouter();
  const isMultiplePoints = selectedPoints ? selectedPoints?.length > 1 : false;

  // Configuração de modulos de operaç]ão temproaria
  const handleTemporaryModeCreate = () => {
    if (!selectedPoints) return;

    TemporaryModePointSelector.clear();
    TemporaryModePointSelector.set(selectedPoints.map((point) => point?.properties?.id));
    router.push(ROUTES.OPERATION_MODES_TEMPORARY_NEW);
  };

  return (
    <Modal open={show} onClose={() => setShow(false)} title={`Operações do ponto`} size="sm">
      <div className="flex flex-col gap-2">
        {isMultiplePoints ? (
          <>
            <Button type="button" variant="default">
              Editar componentes
            </Button>
            <Button type="button" variant="default">
              Comandos
            </Button>
            <Button type="button" variant="default" onClick={handleTemporaryModeCreate}>
              Modo de operação temporária
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="default">
              Ver/Editar Informações do ponto IP
            </Button>
            <Button type="button" variant="default">
              Comandos
            </Button>
            <Button type="button" variant="default">
              Clonar
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
};
