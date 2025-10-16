import { EventEmitter } from 'events';
import { AlertProps } from '~/interfaces/alerts';

// Tipos de eventos do sistema de notificações
export enum NotificationEventType {
  NEW_ALERT = 'new-alert',
  HEARTBEAT = 'heartbeat',
}

// Tipos de dados específicos para cada evento
export type NotificationEventData =
  | { type: NotificationEventType.NEW_ALERT; data: AlertProps }
  | { type: NotificationEventType.HEARTBEAT; data: { message: string } };

// Interface de evento genérico
export interface NotificationEvent {
  type: NotificationEventType;
  timestamp: number;
  data: AlertProps | { message: string };
}

/**
 * Event Bus Singleton
 * Sistema Pub/Sub em memória para broadcast de eventos SSE
 */
class NotificationEventBus extends EventEmitter {
  private static instance: NotificationEventBus;

  private constructor() {
    super();
    // Suporta até 100 clientes simultâneos
    this.setMaxListeners(100);
  }

  /**
   * Retorna a instância única do Event Bus
   */
  static getInstance(): NotificationEventBus {
    if (!NotificationEventBus.instance) {
      NotificationEventBus.instance = new NotificationEventBus();
    }
    return NotificationEventBus.instance;
  }

  /**
   * Publicar evento para todos os listeners
   */
  publish(event: NotificationEvent): void {
    this.emit(event.type, event);
    console.log(`[EventBus] Evento publicado: ${event.type}`, {
      timestamp: new Date(event.timestamp).toISOString(),
      dataKeys: Object.keys(event.data || {}),
    });
  }

  /**
   * Subscrever a um tipo de evento
   * @returns Função para unsubscribe
   */
  subscribe(
    eventType: NotificationEventType,
    listener: (event: NotificationEvent) => void,
  ): () => void {
    this.on(eventType, listener);
    console.log(
      `[EventBus] Novo listener para: ${eventType} (total: ${this.getListenerCount(eventType)})`,
    );

    // Retorna função para cancelar inscrição
    return () => {
      this.off(eventType, listener);
      console.log(
        `[EventBus] Listener removido: ${eventType} (total: ${this.getListenerCount(eventType)})`,
      );
    };
  }

  /**
   * Retorna número de listeners para um tipo de evento
   */
  getListenerCount(eventType: NotificationEventType): number {
    return this.listenerCount(eventType);
  }

  /**
   * Retorna total de listeners ativos
   */
  getTotalListeners(): number {
    return this.eventNames().reduce((total, event) => {
      return total + this.listenerCount(event as string);
    }, 0);
  }

  /**
   * Remove todos os listeners (usado em cleanup)
   */
  cleanup(): void {
    this.removeAllListeners();
    console.log('[EventBus] Todos os listeners removidos');
  }
}

// Exporta instância única do Event Bus
export const eventBus = NotificationEventBus.getInstance();
