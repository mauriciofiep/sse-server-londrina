import { useRef, useState } from 'react';
import LightingPointForm from '~/app/(admin)/public-lighting-points/components/lighting-point-form';
import { usePublicLightingPoint } from '~/app/(admin)/public-lighting-points/contexts/public-lighting-point-context';
import { ActionButton } from '~/components/actions';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultResponse } from '~/interfaces/api';
import { LightingPoint, LightingPointFormData } from '~/interfaces/public-lighting-point';
import { LightingPointFormDataSchema } from '~/validations/public-lighting-point';

export const ModalPoint = ({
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
  const { point, refresh } = usePublicLightingPoint();
  const { showSuccess, showError } = useMessageDialog();

  const [isEditing, setIsEditing] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsPending(true);
    if (formRef.current) {
      const form = formRef.current.querySelector('form');
      if (form) {
        form.requestSubmit();
      }
    }
  };

  const handleFormSuccess = (
    data: LightingPointFormData,
    response: DefaultResponse<LightingPoint>,
  ) => {
    if (!response.success) {
      showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
      return;
    }

    showSuccess('Sucesso', ['Ponto atualizado com sucesso!']);
    setIsEditing(false);
    setIsPending(false);
    refresh();

    if (onMapRefresh) {
      onMapRefresh();
    }
    if (onCloseMainModal) {
      onCloseMainModal();
    }
  };

  return (
    <Modal
      open={show}
      onClose={() => setShow(false)}
      title={isEditing ? 'Editar Ponto IP' : 'Visualizar Ponto IP'}
      size="full"
      footer={
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => (isEditing ? setIsEditing(false) : setShow(false))}
          >
            {isEditing ? 'Cancelar' : 'Fechar'}
          </Button>
          {!isEditing ? (
            <ActionButton
              label="Editar"
              variant="default"
              onClick={() => setIsEditing(true)}
              permission="edit_ip_point"
            />
          ) : (
            <Button type="button" onClick={handleSubmit} disabled={isPending}>
              {isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          )}
        </div>
      }
    >
      <div className="max-h-[calc(90vh-8rem)] overflow-y-auto px-4" ref={formRef}>
        <LightingPointForm
          point={point!}
          schema={LightingPointFormDataSchema}
          readOnly={!isEditing}
          isMapView
          onSuccess={handleFormSuccess}
        />
      </div>
    </Modal>
  );
};
