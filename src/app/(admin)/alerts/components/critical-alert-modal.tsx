'use client';

import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertTriangle, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { AlertProps } from '~/interfaces/alerts';

interface CriticalAlertModalProps {
  alert: AlertProps | null;
  open: boolean;
  onClose: () => void;
}

export const CriticalAlertModal = ({ alert, open, onClose }: CriticalAlertModalProps) => {
  const router = useRouter();

  const handleViewDetails = () => {
    if (alert) {
      onClose();
      router.push(ROUTES.ALERTS_SHOW(alert.id));
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      onClose();
    }
  };

  // Renderizar Dialog sempre, mas só mostrar quando open=true E alert existe
  return (
    <Dialog open={open && alert !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-md"
        onEscapeKeyDown={(e) => e.preventDefault()} // Desabilita fechar com ESC
        onPointerDownOutside={(e) => e.preventDefault()} // Desabilita fechar ao clicar fora
        onInteractOutside={(e) => e.preventDefault()} // Desabilita interações fora do modal
      >
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg font-semibold text-gray-900">
                Novo Alerta Crítico
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-gray-500">
                Um novo alerta foi registrado no sistema
              </DialogDescription>
            </div>
            <button onClick={onClose} className="flex-shrink-0 text-gray-400 hover:text-gray-500">
              <X className="h-5 w-5" />
            </button>
          </div>
        </DialogHeader>

        {/* Aviso amarelo */}
        <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">Atenção:</span> Este alerta requer ação imediata. Clique
            em Ver Detalhes para mais informações.
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          <Button onClick={handleViewDetails} className="bg-red-600 hover:bg-red-700">
            Ver Detalhes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
