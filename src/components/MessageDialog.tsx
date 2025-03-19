// components/ui/MessageDialog.tsx

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
} from '@/components/ui';

interface MessageDialogProps {
  open: boolean;
  type: 'error' | 'success' | 'confirmation';
  title: string;
  description: string[];
  onClose: () => void;
  onConfirm?: () => void;
}

const MessageDialog: React.FC<MessageDialogProps> = ({
  open,
  type,
  title,
  description,
  onClose,
  onConfirm,
}) => {
  // Definindo estilos ou ícones baseados no tipo
  const isError = type === 'error';
  const isConfirmation = type === 'confirmation';
  const titleClass = isError
    ? 'text-red-600'
    : isConfirmation
      ? 'text-yellow-600'
      : 'text-green-600';

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={titleClass}>{title}</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          {description.map((desc, index) => (
            <p key={index} className="mb-2">
              {desc}
            </p>
          ))}
        </div>
        <DialogFooter>
          {isConfirmation ? (
            <>
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  onConfirm?.();
                  onClose();
                }}
              >
                Confirmar
              </Button>
            </>
          ) : (
            <Button onClick={onClose}>Fechar</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MessageDialog;
