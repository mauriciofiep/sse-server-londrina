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
  type: 'error' | 'success';
  title: string;
  description: string[];
  onClose: () => void;
}

const MessageDialog: React.FC<MessageDialogProps> = ({
  open,
  type,
  title,
  description,
  onClose,
}) => {
  // Definindo estilos ou ícones baseados no tipo
  const isError = type === 'error';
  const titleClass = isError ? 'text-red-600' : 'text-green-600';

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
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MessageDialog;
