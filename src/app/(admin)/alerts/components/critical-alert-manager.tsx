'use client';

import { useEffect, useState } from 'react';
import { useProfile } from '~/contexts/ProfileContext';
import { useSSE } from '~/hooks/useSSE';
import { AlertProps } from '~/interfaces/alerts';
import { logger } from '~/lib/logger';
import { hasPermission } from '~/misc/permissions';
import { CriticalAlertModal } from './critical-alert-modal';

/**
 * Componente que gerencia a abertura automática do modal de alertas críticos
 *
 * Conecta-se ao SSE Service (singleton) para receber notificações em tempo real.
 * Quando o Laravel notifica sobre um novo alerta com status = 1 (não verificado),
 * o modal é exibido automaticamente.
 *
 * A conexão SSE persiste através de:
 * - Hot reload (salvando arquivos)
 * - Navegação entre páginas
 * - Remontagem deste componente
 */
export const CriticalAlertManager = () => {
  const profile = useProfile();
  const [criticalAlert, setCriticalAlert] = useState<AlertProps | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { lastEvent, status, isConnected } = useSSE('/api/notifications/stream');

  useEffect(() => {
    if (!lastEvent) {
      logger.debug('[CriticalAlertManager] 💤 Nenhum evento ainda');
      return;
    }

    if (lastEvent.type !== 'new-alert') {
      logger.debug('[CriticalAlertManager] ⏭️ Ignorando evento tipo:', lastEvent.type);
      return;
    }

    if (!profile || !hasPermission(profile, 'view_alert')) {
      return;
    }

    const newAlert = lastEvent.data as AlertProps;

    logger.info('[CriticalAlertManager] 📩 Processando novo alerta:', {
      id: newAlert.id,
      status: newAlert.status,
      timestamp: lastEvent.timestamp,
    });

    if (newAlert.status === 1) {
      logger.info('[CriticalAlertManager] ✅ Abrindo modal para alerta crítico ID:', newAlert.id);
      setCriticalAlert(newAlert);
      setModalOpen(true);
    } else {
      logger.debug(
        '[CriticalAlertManager] ⏭️ Alerta ignorado - status não é 1 (atual:',
        newAlert.status,
        ')',
      );
    }
  }, [lastEvent, profile]);

  const handleClose = () => {
    logger.debug('[CriticalAlertManager] 🚪 Modal fechado pelo usuário');
    setModalOpen(false);
    setCriticalAlert(null);
  };

  return (
    <>
      {process.env.NODE_ENV === 'development' && !isConnected && (
        <div
          className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          <span className="text-sm font-medium">
            {status === 'connecting' && '🔄 Conectando ao servidor...'}
            {status === 'disconnected' && '❌ Desconectado'}
            {status === 'error' && '⚠️ Erro - Tentando reconectar...'}
          </span>
        </div>
      )}

      <CriticalAlertModal alert={criticalAlert} open={modalOpen} onClose={handleClose} />
    </>
  );
};
