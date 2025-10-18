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
import { AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ROUTES } from '~/configs/routes';
import { AlertProps } from '~/interfaces/alerts';
import { logger } from '~/lib/logger';

interface CriticalAlertModalProps {
  alert: AlertProps | null;
  open: boolean;
  onClose: () => void;
}

export const CriticalAlertModal = ({ alert, open, onClose }: CriticalAlertModalProps) => {
  const router = useRouter();
  const audioContextRef = useRef<AudioContext | null>(null);
  const hasPlayedRef = useRef<boolean>(false);

  /**
   * Toca som de alerta usando Web Audio API
   * Som: 3 beeps curtos (tipo alarme de notificação)
   */
  const playAlertSound = () => {
    try {
      // Criar AudioContext se ainda não existe
      if (!audioContextRef.current) {
        const AudioContextClass =
          window.AudioContext ||
          (window as Window & typeof globalThis & { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        audioContextRef.current = new AudioContextClass();
      }

      const audioContext = audioContextRef.current;
      const currentTime = audioContext.currentTime;

      // Configuração dos beeps
      const beepCount = 3;
      const beepDuration = 0.1; // 100ms
      const beepFrequency = 800; // Hz (tom médio-alto)
      const beepGap = 0.15; // 150ms entre beeps

      for (let i = 0; i < beepCount; i++) {
        // Criar oscilador (gera o som)
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configurar tom (onda senoidal = som suave)
        oscillator.type = 'sine';
        oscillator.frequency.value = beepFrequency;

        // Configurar volume com fade in/out suave
        const startTime = currentTime + i * (beepDuration + beepGap);
        const endTime = startTime + beepDuration;

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01); // Fade in rápido
        gainNode.gain.linearRampToValueAtTime(0, endTime); // Fade out

        // Tocar beep
        oscillator.start(startTime);
        oscillator.stop(endTime);
      }

      logger.info('[CriticalAlertModal] 🔊 Som de alerta tocado');
    } catch (error) {
      logger.error('[CriticalAlertModal] ❌ Erro ao tocar som de alerta:', error);
    }
  };

  /**
   * Tocar som quando modal abrir (apenas uma vez por alerta)
   */
  useEffect(() => {
    if (open && alert && !hasPlayedRef.current) {
      logger.debug('[CriticalAlertModal] 🔔 Modal aberto, tocando som...');
      playAlertSound();
      hasPlayedRef.current = true;
    }

    // Reset quando modal fechar
    if (!open) {
      hasPlayedRef.current = false;
    }
  }, [open, alert]);

  /**
   * Cleanup: fechar AudioContext quando componente desmontar
   */
  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        logger.debug('[CriticalAlertModal] 🔇 AudioContext fechado');
      }
    };
  }, []);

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

  return (
    <Dialog open={open && alert !== null} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-md"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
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
          </div>
        </DialogHeader>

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
          <Button onClick={handleViewDetails} variant="destructive">
            Ver Detalhes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
