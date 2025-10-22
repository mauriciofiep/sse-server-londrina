import { EventEmitter } from 'events';
import { AlertNotificationData } from '~/interfaces/alerts';
import { logger } from './logger';

// Tipos de eventos do sistema de notificações
export enum NotificationEventType {
  NEW_ALERT = 'new-alert',
  UPDATE_ALERT = 'update-alert',
  HEARTBEAT = 'heartbeat',
}

// Tipos de dados específicos para cada evento
export type NotificationEventData =
  | { type: NotificationEventType.NEW_ALERT; data: AlertNotificationData }
  | { type: NotificationEventType.UPDATE_ALERT; data: AlertNotificationData }
  | { type: NotificationEventType.HEARTBEAT; data: { message: string } };

// Interface de evento genérico
export interface NotificationEvent {
  type: NotificationEventType;
  timestamp: number;
  data: AlertNotificationData | { message: string; sessionId?: string; isReconnection?: boolean };
}

// Usar globalThis para persistir Event Bus através de HMR (Hot Module Replacement)
// Em desenvolvimento, Next.js pode recriar o módulo, mas globalThis persiste
const globalForEventBus = globalThis as unknown as {
  notificationEventBus: NotificationEventBus | undefined;
  eventBusCleanupInterval: NodeJS.Timeout | undefined;
};

/**
 * Event Bus Singleton
 * Sistema Pub/Sub em memória para broadcast de eventos SSE
 *
 * ⚠️ IMPORTANTE: Usa globalThis para sobreviver ao HMR do Next.js
 * Isso garante que os listeners não sejam perdidos quando módulos são recarregados
 */
class NotificationEventBus extends EventEmitter {
  private lastNewAlertEvent: NotificationEvent | null = null; // Armazena último alerta
  private eventBuffer: NotificationEvent[] = []; // Buffer de eventos recentes (últimos 5min)
  private readonly BUFFER_MAX_AGE = 5 * 60 * 1000; // 5 minutos em ms
  private readonly BUFFER_MAX_SIZE = 50; // Máximo de 50 eventos no buffer

  private constructor() {
    super();
    // Suporta até 100 clientes simultâneos
    this.setMaxListeners(100);

    // Limpeza periódica do buffer (a cada minuto)
    // ⚠️ IMPORTANTE: Só criar se ainda não existe (evita múltiplos intervalos durante HMR)
    if (!globalForEventBus.eventBusCleanupInterval) {
      logger.info('[EventBus] 🧹 Inicializando limpeza periódica do buffer');
      globalForEventBus.eventBusCleanupInterval = setInterval(() => this.cleanupBuffer(), 60000);
    }
  }

  /**
   * Retorna a instância única do Event Bus
   */
  static getInstance(): NotificationEventBus {
    if (!globalForEventBus.notificationEventBus) {
      logger.info('[EventBus] 🏗️ Criando instância singleton do EventBus');
      globalForEventBus.notificationEventBus = new NotificationEventBus();
    } else {
      logger.info('[EventBus] ♻️ Reutilizando instância existente do EventBus');
    }
    return globalForEventBus.notificationEventBus;
  }

  /**
   * Publicar evento para todos os listeners
   */
  publish(event: NotificationEvent): void {
    // Armazenar último evento de novo alerta
    if (event.type === NotificationEventType.NEW_ALERT) {
      this.lastNewAlertEvent = event;

      // Adicionar ao buffer de eventos
      this.eventBuffer.push(event);

      // Limitar tamanho do buffer
      if (this.eventBuffer.length > this.BUFFER_MAX_SIZE) {
        this.eventBuffer.shift(); // Remove o mais antigo
      }

      logger.debug(`[EventBus] Último alerta armazenado no buffer:`, {
        alertId: (event.data as AlertNotificationData).id,
        timestamp: event.timestamp,
        bufferSize: this.eventBuffer.length,
      });
    }

    this.emit(event.type, event);
    logger.info(`[EventBus] Evento publicado: ${event.type}`, {
      timestamp: new Date(event.timestamp).toISOString(),
      dataKeys: Object.keys(event.data || {}),
      listeners: this.getListenerCount(event.type),
    });
  }

  /**
   * Retorna o último evento de novo alerta (se houver)
   */
  getLastNewAlert(): NotificationEvent | null {
    return this.lastNewAlertEvent;
  }

  /**
   * Retorna eventos recentes do buffer (últimos X minutos)
   */
  getRecentEvents(maxAgeMs: number = this.BUFFER_MAX_AGE): NotificationEvent[] {
    const now = Date.now();
    return this.eventBuffer.filter((event) => now - event.timestamp <= maxAgeMs);
  }

  /**
   * Limpa eventos antigos do buffer
   */
  private cleanupBuffer(): void {
    const now = Date.now();
    const before = this.eventBuffer.length;

    this.eventBuffer = this.eventBuffer.filter(
      (event) => now - event.timestamp <= this.BUFFER_MAX_AGE,
    );

    const removed = before - this.eventBuffer.length;
    if (removed > 0) {
      logger.debug(`[EventBus] Buffer limpo: ${removed} eventos antigos removidos`);
    }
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
    logger.debug(
      `[EventBus] Novo listener para: ${eventType} (total: ${this.getListenerCount(eventType)})`,
    );

    // Retorna função para cancelar inscrição
    return () => {
      this.off(eventType, listener);
      logger.debug(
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
    logger.info('[EventBus] Todos os listeners removidos');
  }
}

// Exporta instância única do Event Bus
export const eventBus = NotificationEventBus.getInstance();
