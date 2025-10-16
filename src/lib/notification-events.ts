import { AlertProps } from '~/interfaces/alerts';
import { eventBus, NotificationEvent, NotificationEventType } from './event-bus';

/**
 * Helper para publicar evento de novo alerta
 */
export function publishNewAlert(alert: AlertProps): void {
  const event: NotificationEvent = {
    type: NotificationEventType.NEW_ALERT,
    timestamp: Date.now(),
    data: alert,
  };

  eventBus.publish(event);
}

/**
 * Helper para publicar heartbeat (keep-alive)
 */
export function publishHeartbeat(): void {
  const event: NotificationEvent = {
    type: NotificationEventType.HEARTBEAT,
    timestamp: Date.now(),
    data: { message: 'ping' },
  };

  eventBus.publish(event);
}
