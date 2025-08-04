import Modal from '~/components/Modal';
import { Button } from '~/components/ui';

export const ModalCommand = ({
  show,
  setShow,
}: {
  show: boolean;
  setShow: (data: boolean) => void;
}) => {
  return (
    <Modal
      open={show}
      onClose={() => setShow(false)}
      title={'Comandos do Ponto IP'}
      size="full"
      footer={
        <div className="flex gap-2 justify-end">
          <Button type="button" onClick={() => console.log('cancelar operação')} disabled={false}>
            Cancelar operação
          </Button>
        </div>
      }
    >
      <div className="max-h-[calc(90vh-8rem)] overflow-y-auto px-4">Comandos aqui</div>
    </Modal>
  );
};
