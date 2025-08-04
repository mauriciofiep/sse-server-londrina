import { useEffect, useState } from 'react';
import { OccurrenceForm } from '~/app/(admin)/occurrences/components/occurrence-form';
import { showOccurrenceAction } from '~/app/actions/occurrences';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { OccurrenceProps } from '~/interfaces/occurrences';

export const ModalOccurrence = ({
  occurrence_id,
  show,
  setShow,
  point,
}: {
  occurrence_id: number;
  show: boolean;
  setShow: (data: boolean) => void;
  point?: {
    setShow: (data: boolean) => void;
  };
}) => {
  const [occurrence, setOccurrence] = useState<OccurrenceProps | undefined>(undefined);

  useEffect(() => {
    const get = async () => {
      const response = await showOccurrenceAction(occurrence_id);
      setOccurrence(response?.data);
    };

    if (occurrence_id) {
      get();
    }
  }, [occurrence_id]);

  if (!occurrence_id || !occurrence) return;
  return (
    <Modal
      open={show}
      onClose={() => setShow(false)}
      title={'Detalhes da ocorrência'}
      size="full"
      footer={
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setShow(false)}>
            Cancelar
          </Button>
        </div>
      }
    >
      <div className="max-h-[calc(90vh-8rem)] overflow-y-auto px-4">
        <OccurrenceForm occurrence={occurrence} isMapView onClick={() => point?.setShow(true)} />
      </div>
    </Modal>
  );
};
