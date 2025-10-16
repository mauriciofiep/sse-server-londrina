'use client';

import { useEffect, useRef, useState } from 'react';
import { useSSE } from '~/hooks/useSSE';
import { AlertProps } from '~/interfaces/alerts';
import { NotificationEventType } from '~/lib/event-bus';
import { CriticalAlertModal } from './critical-alert-modal';

/**
 * Componente que gerencia a abertura automática do modal de alertas críticos
 * APENAS quando um novo alerta é recebido via SSE em tempo real (Laravel notifica)
 *
 * NÃO abre modal ao entrar no sistema ou recarregar página
 */
export const CriticalAlertManager = () => {
  const [criticalAlert, setCriticalAlert] = useState<AlertProps | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const shownAlertIdsRef = useRef<Set<number>>(new Set());

  // Escutar eventos SSE diretamente (em tempo real)
  const { lastEvent } = useSSE('/api/notifications/stream');

  useEffect(() => {
    // APENAS abrir modal se:
    // 1. Evento SSE de novo alerta recebido
    // 2. Alerta com status = 1 (não verificado)
    // 3. Ainda não foi mostrado
    if (lastEvent && lastEvent.type === NotificationEventType.NEW_ALERT) {
      const newAlert = lastEvent.data as AlertProps;

      console.log('[CriticalAlertManager] Evento SSE recebido:', {
        id: newAlert.id,
        status: newAlert.status,
        jaFoiMostrado: shownAlertIdsRef.current.has(newAlert.id),
      });

      // Verificar se é alerta crítico (status = 1) e não foi mostrado
      if (newAlert.status === 1 && !shownAlertIdsRef.current.has(newAlert.id)) {
        console.log('[CriticalAlertManager] ✅ Abrindo modal para alerta crítico:', newAlert.id);

        setCriticalAlert(newAlert);
        setModalOpen(true);

        // Marcar como mostrado para não abrir novamente
        shownAlertIdsRef.current.add(newAlert.id);
      } else {
        console.log('[CriticalAlertManager] ⏭️ Alerta ignorado (status != 1 ou já foi mostrado)');
      }
    }
  }, [lastEvent]);

  const handleClose = () => {
    setModalOpen(false);
    setCriticalAlert(null);
  };

  return <CriticalAlertModal alert={criticalAlert} open={modalOpen} onClose={handleClose} />;
};
