import React, { ReactNode } from 'react';
import Modal from '~/components/Modal';

interface OrnamentalMapModalProps {
  isOpen: boolean;
  setShowModal: (data: boolean) => void;
  children: ReactNode;
}
export const OrnamentalMapModal = ({
  isOpen = false,
  setShowModal,
  children,
}: OrnamentalMapModalProps) => {
  return (
    <Modal
      open={isOpen}
      onClose={() => setShowModal(false)}
      title="Selecionar pontos ornamentais"
      size="xl"
      showCloseButton
      showCloseButtonText="Selecionar"
    >
      {children}
    </Modal>
  );
};
