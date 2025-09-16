import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';
import { PublicLightingPointProvider } from '~/app/(admin)/public-lighting-points/contexts/public-lighting-point-context';
import { ActionButton } from '~/components/actions';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { FeatureType } from '~/constants/map';
import { isCommandPoint } from '~/constants/point';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { useProfile } from '~/contexts/ProfileContext';

import { CommandStatus } from '~/interfaces/commands';
import type { PlatformParameters } from '~/interfaces/parameters';
import { detectFeatureType, hasRequiredPermissionMap } from '../../helpers/helpers';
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
  parameters,
  onMapRefresh,
  commandStatus,
}: {
  show: boolean;
  selectedPoints: GeoJSON.Feature[] | null;
  parameters: PlatformParameters | null;
  setShow: (data: boolean) => void;
  onMapRefresh?: () => void;
  commandStatus: CommandStatus[];
}) => {
  const commandPermissions = [
    'send_command_turn_on_off',
    'send_command_dim',
    'send_command_status',
    'send_command_reset',
    'send_command_firmware_update',
  ];

  const profile = useProfile();
  const router = useRouter();
  const { showError } = useMessageDialog();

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

  const hasRequiredPermission = (requiredPerms: string[]) => {
    return hasRequiredPermissionMap({
      profile,
      permissions: commandPermissions,
      requiredPermissions: requiredPerms,
    });
  };

  const CommandButton = () => {
    const hasPermission = hasRequiredPermission(commandPermissions);

    if (!hasPermission) return;
    return (
      <Button type="button" variant="default" onClick={() => setShowModalCommand(true)}>
        Comandos
      </Button>
    );
  };

  // Se existir comando executado, abrirá a modal automaticamente
  useEffect(() => {
    const hasActiveCommands = commandStatus.length > 0;
    if (hasActiveCommands && !show) {
      setShow(true);
    }
  }, [commandStatus, setShow, show]);

  return (
    <Modal open={show} onClose={() => setShow(false)} title={`Operações do ponto`} size="sm">
      <div className="flex flex-col gap-2">
        {isMultiplePoints ? (
          <>
            <ActionButton
              label="Editar componentes"
              variant="default"
              permission="bulk_edit_ip_point"
              onClick={handlEditComponent}
            />

            <CommandButton />

            <ActionButton
              label="Modo de operação temporária"
              variant="default"
              permission="create_temporary_operating_modes"
              onClick={handleTemporaryModeCreate}
            />
          </>
        ) : (
          <>
            <ActionButton
              label="Ver/Editar Informações do ponto IP"
              variant="default"
              permission="view_ip_point"
              onClick={handleShowModal}
            />

            <CommandButton />

            {selectedPoint && isCommandPoint(selectedPoint.point_type) && (
              <ActionButton
                label="Clonar"
                variant="default"
                permission="clone_ip_point"
                onClick={() => setShowModalClonedPoint(true)}
              />
            )}
          </>
        )}
      </div>
      <ModalCommand
        show={showModalCommand}
        setShow={setShowModalCommand}
        pointIds={
          commandStatus.length > 0
            ? commandStatus.map((status) => status.point_id)
            : (selectedPoints || []).map((point) => point?.properties?.id)
        }
        status={commandStatus}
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
          <ModalPoint
            show={showModalPoint}
            setShow={setShowModalPoint}
            onMapRefresh={onMapRefresh}
            onCloseMainModal={() => setShow(false)}
          />
          <ModalClonedPoint
            show={showModalClonedPoint}
            setShow={setShowModalClonedPoint}
            onMapRefresh={onMapRefresh}
            onCloseMainModal={() => setShow(false)}
          />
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
          seShowModalAction={setShow}
        />
      )}
    </Modal>
  );
};
