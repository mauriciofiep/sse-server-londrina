import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
} from '@/components/ui';

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  showCloseButton?: boolean;
  showCloseButtonText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | 'map';
  onClose: () => void;
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  open,
  title,
  description,
  onClose,
  showCloseButton = false,
  showCloseButtonText = 'Fechar',
  size = 'md',
  footer,
  children,
}) => {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-3xl',
    full: 'w-full max-w-screen-xl min-h-[80vh]',
    map: 'max-w-3xl',
  };

  const isMapMode = size === 'map';
  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={`${sizeClasses[size]} flex flex-col`}>
        {!isMapMode && (
          <DialogHeader className="p-1">
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
        )}
        <div className="p-1">{children ? children : description}</div>
        {(footer || (showCloseButton && !isMapMode)) && (
          <DialogFooter>
            {footer || <Button onClick={onClose}>{showCloseButtonText}</Button>}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default Modal;
