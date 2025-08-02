import { useEffect, useState } from 'react';
import { AlertForm } from '~/app/(admin)/alerts/components/alert-form';
import { showAlertAction } from '~/app/actions/alerts';
import Modal from '~/components/Modal';
import { AlertProps } from '~/interfaces/alerts';

export const ModalAlert = ({
  show,
  setShow,
  alert_id,
}: {
  alert_id: number;
  show: boolean;
  setShow: (data: boolean) => void;
}) => {
  const [alert, setAlert] = useState<AlertProps | undefined>(undefined);
  useEffect(() => {
    const get = async () => {
      const response = await showAlertAction(alert_id);
      setAlert(response?.data);
    };

    if (alert_id) {
      get();
    }
  }, [alert_id]);

  return (
    <Modal open={show} onClose={() => setShow(false)} title={'Detalhes do alerta'} size="xl">
      <div className="max-h-[calc(90vh-8rem)] overflow-y-auto">
        <AlertForm alert={alert!} isMapView />
      </div>
    </Modal>
  );
};
