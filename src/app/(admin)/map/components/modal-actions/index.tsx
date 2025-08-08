import { useRouter } from 'next/navigation';
import { useState } from 'react';
import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';
import { PublicLightingPointProvider } from '~/app/(admin)/public-lighting-points/contexts/public-lighting-point-context';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { FeatureType } from '~/constants/map';
import { isCommandPoint } from '~/constants/point';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import type { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';
import { detectFeatureType } from '../../helpers/helpers';
import { ModalAlert } from './components/modal-alert';
import { ModalClonedPoint } from './components/modal-cloned';
import { ModalCommand } from './components/modal-command';
import { ModalEditComponent } from './components/modal-edit-component';
import { ModalOccurrence } from './components/modal-occurrence';
import { ModalPoint } from './components/modal-point';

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
  const { showError } = useMessageDialog();
  const parameters = sessionStorageHelper.get('parameters-platform') as PlatformParameters | null;
  const isMultiplePoints = selectedPoints ? selectedPoints?.length > 1 : false;

  const [showModalPoint, setShowModalPoint] = useState<boolean>(false);
  const [showModalClonedPoint, setShowModalClonedPoint] = useState<boolean>(false);
  const [showModalEditComponent, setShowModalEditComponent] = useState<boolean>(false);
  const [showModalAlert, setShowModalAlert] = useState<boolean>(false);
  const [showModalOccurrence, setShowModalOccurrence] = useState<boolean>(false);
  const [showModalCommand, setShowModalCommand] = useState<boolean>(false);

  const selectedPoint = selectedPoints?.[0]?.properties;
  const selectedLayerId = detectFeatureType(selectedPoints?.[0]?.id as string);
  const selectedPointId = (!isMultiplePoints && selectedPoint?.id) ?? undefined;
  const selectedOccurrenceId = selectedPoint?.id_occurrence ?? undefined;
  const selectedAlertId = selectedPoint?.id_alert ?? undefined;

  // Ação para multiplos pontos
  const handleTemporaryModeCreate = () => {
    if (!selectedPoints) return;

    const points = selectedPoints.map((point) => point?.properties?.id);
    const maxPoints = parameters?.max_selection_points;

    if (maxPoints && points.length > maxPoints) {
      showError('Muitos pontos selecionados', [
        `Você selecionou ${points.length} pontos, mas o máximo permitido é ${maxPoints} pontos.`,
        'Por favor, reduza a seleção e tente novamente.',
      ]);
      return;
    }

    TemporaryModePointSelector.clear();
    TemporaryModePointSelector.set(points);
    router.push(ROUTES.OPERATION_MODES_TEMPORARY_NEW);
  };

  // Açoes para multiplos pontos
  const handlEditComponent = () => {
    setShowModalEditComponent(true);
  };

  const handleShowModal = () => {
    switch (selectedLayerId) {
      case FeatureType.ALERT:
        setShowModalAlert(true);
        break;
      case FeatureType.OCCURRENCE:
        setShowModalOccurrence(true);
        break;
      default:
        setShowModalPoint(true);
        break;
    }
  };

  return (
    <Modal open={show} onClose={() => setShow(false)} title={`Operações do ponto`} size="sm">
      <div className="flex flex-col gap-2">
        {isMultiplePoints ? (
          <>
            <Button type="button" variant="default" onClick={handlEditComponent}>
              Editar componentes
            </Button>
            <Button type="button" variant="default" onClick={() => setShowModalCommand(true)}>
              Comandos
            </Button>
            <Button type="button" variant="default" onClick={handleTemporaryModeCreate}>
              Modo de operação temporária
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="default" onClick={handleShowModal}>
              Ver/Editar Informações do ponto IP
            </Button>
            <Button type="button" variant="default" onClick={() => setShowModalCommand(true)}>
              Comandos
            </Button>
            {selectedPoint && isCommandPoint(selectedPoint.point_type) && (
              <Button type="button" variant="default" onClick={() => setShowModalClonedPoint(true)}>
                Clonar
              </Button>
            )}
          </>
        )}
      </div>
      <ModalCommand
        show={showModalCommand}
        setShow={setShowModalCommand}
        pointIds={(selectedPoints || []).map((point) => point?.properties?.id)}
      />

      {selectedPointId && (
        <PublicLightingPointProvider id={selectedPointId}>
          {selectedAlertId && (
            <ModalAlert
              show={showModalAlert}
              setShow={setShowModalAlert}
              alert_id={selectedAlertId}
            />
          )}
          {selectedOccurrenceId && (
            <ModalOccurrence
              occurrence_id={selectedOccurrenceId}
              show={showModalOccurrence}
              setShow={setShowModalOccurrence}
              point={{
                setShow: setShowModalPoint,
              }}
            />
          )}
          <ModalPoint show={showModalPoint} setShow={setShowModalPoint} />
          <ModalClonedPoint show={showModalClonedPoint} setShow={setShowModalClonedPoint} />
        </PublicLightingPointProvider>
      )}
      {isMultiplePoints && selectedPoints?.length && (
        <ModalEditComponent
          show={showModalEditComponent}
          setShow={setShowModalEditComponent}
          points={selectedPoints.map((point) => ({
            id: point?.properties?.id,
            tag: point?.properties?.tag,
          }))}
        />
      )}
    </Modal>
  );
};
