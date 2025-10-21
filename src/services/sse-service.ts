import { EventEmitter } from 'events';
import { logger } from '~/lib/logger';

export type SSEStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface SSEEvent {
  type: string;
  data: unknown;
  timestamp: number;
}

/**
 * Serviço Singleton para gerenciar conexão SSE
 *
 * Persiste através de:
 * - Hot Module Replacement (HMR)
 * - Navegação entre páginas
 * - Remontagem de componentes
 *
 * A conexão só é fechada quando:
 * - Usuário faz logout
 * - Usuário fecha aba/navegador
 * - Erro irrecuperável após todas tentativas de reconexão
 */
class SSEService extends EventEmitter {
  private static instance: SSEService;
  private eventSource: EventSource | null = null;
  private url: string = '';
  private status: SSEStatus = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3 segundos
  private reconnectTimeoutId: NodeJS.Timeout | null = null;

  private constructor() {
    super();
    this.setMaxListeners(100); // Suporta até 100 listeners simultâneos
  }

  /**
   * Retorna instância única (Singleton Pattern)
   */
  public static getInstance(): SSEService {
    if (!SSEService.instance) {
      logger.info('[SSE Service] 🏗️ Criando instância singleton');
      SSEService.instance = new SSEService();
    }
    return SSEService.instance;
  }

  /**
   * Conectar ao servidor SSE
   * Se já estiver conectado, não faz nada (reutiliza conexão existente)
   */
  public connect(url: string): void {
    // Evita múltiplas conexões
    if (this.eventSource && this.eventSource.readyState !== EventSource.CLOSED) {
      logger.debug('[SSE Service] ♻️ Conexão já existe, reutilizando');
      return;
    }

    this.url = url;
    this.updateStatus('connecting');

    logger.info('[SSE Service] 🔌 Conectando a:', url);

    try {
      this.eventSource = new EventSource(url, {
        withCredentials: true, // Enviar cookies de autenticação
      });

      this.setupEventHandlers();
    } catch (error) {
      logger.error('[SSE Service] ❌ Erro ao criar EventSource:', error);
      this.handleError();
    }
  }

  /**
   * Configurar handlers de eventos do EventSource
   */
  private setupEventHandlers(): void {
    if (!this.eventSource) return;

    // Evento: Conexão estabelecida
    this.eventSource.onopen = () => {
      logger.info('[SSE Service] ✅ Conexão estabelecida com sucesso');
      this.reconnectAttempts = 0; // Resetar contador de tentativas
      this.updateStatus('connected');

      // Cancelar timeout de reconexão pendente
      if (this.reconnectTimeoutId) {
        clearTimeout(this.reconnectTimeoutId);
        this.reconnectTimeoutId = null;
      }
    };

    // Evento: Mensagem genérica (não usamos, mas mantemos por compatibilidade)
    this.eventSource.onmessage = (event: MessageEvent) => {
      logger.debug('[SSE Service] 📩 Mensagem genérica recebida');
      try {
        const data = JSON.parse(event.data);
        this.emit('message', data);
      } catch (error) {
        logger.error('[SSE Service] ⚠️ Erro ao parsear mensagem:', error);
      }
    };

    // Evento customizado: new-alert
    this.eventSource.addEventListener('new-alert', (event: MessageEvent) => {
      logger.info('[SSE Service] 🚨 Evento new-alert recebido');
      try {
        const eventData = JSON.parse(event.data);
        logger.debug('[SSE Service] 📦 Dados do alerta:', {
          id: eventData.data?.id,
          status: eventData.data?.status,
          timestamp: eventData.timestamp,
        });

        // Emitir evento para todos os listeners
        this.emit('new-alert', eventData);
      } catch (error) {
        logger.error('[SSE Service] ⚠️ Erro ao parsear new-alert:', error);
      }
    });

    // Evento customizado: update-alert
    this.eventSource.addEventListener('update-alert', (event: MessageEvent) => {
      logger.info('[SSE Service] 🔄 Evento update-alert recebido');
      try {
        const eventData = JSON.parse(event.data);
        logger.debug('[SSE Service] 📦 Dados do alerta atualizado:', {
          id: eventData.data?.id,
          status: eventData.data?.status,
          timestamp: eventData.timestamp,
        });

        // Emitir evento para todos os listeners
        this.emit('update-alert', eventData);
      } catch (error) {
        logger.error('[SSE Service] ⚠️ Erro ao parsear update-alert:', error);
      }
    });

    // Evento customizado: heartbeat
    this.eventSource.addEventListener('heartbeat', (event: MessageEvent) => {
      try {
        const eventData = JSON.parse(event.data);
        logger.debug('[SSE Service] 💓 Heartbeat recebido');
        this.emit('heartbeat', eventData);
      } catch (error) {
        logger.error('[SSE Service] ⚠️ Erro ao parsear heartbeat:', error);
      }
    });

    // Evento: Erro de conexão
    this.eventSource.onerror = (event) => {
      logger.error('[SSE Service] 💥 Erro na conexão SSE:', event);
      this.handleError();
    };
  }

  /**
   * Atualizar status e notificar listeners
   */
  private updateStatus(newStatus: SSEStatus): void {
    if (this.status !== newStatus) {
      this.status = newStatus;
      logger.info(`[SSE Service] 📊 Status: ${this.status}`);
      this.emit('status-change', this.status);
    }
  }

  /**
   * Tratar erros e tentar reconectar automaticamente
   */
  private handleError(): void {
    this.updateStatus('error');
    this.disconnect(false); // Fechar sem resetar tentativas de reconexão

    // Verificar se deve tentar reconectar
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      logger.warn(
        `[SSE Service] 🔄 Tentando reconectar (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`,
      );

      // Agendar reconexão
      this.reconnectTimeoutId = setTimeout(() => {
        this.connect(this.url);
      }, this.reconnectDelay);
    } else {
      logger.error('[SSE Service] 🛑 Máximo de tentativas de reconexão atingido');
      this.updateStatus('disconnected');
      this.emit('reconnect-failed');
    }
  }

  /**
   * Desconectar do servidor SSE
   *
   * @param resetReconnectAttempts - Se true, reseta contador de tentativas (usado em logout)
   */
  public disconnect(resetReconnectAttempts = true): void {
    if (this.eventSource) {
      logger.info('[SSE Service] 🔌 Desconectando...');
      this.eventSource.close();
      this.eventSource = null;
    }

    // Cancelar timeout de reconexão pendente
    if (this.reconnectTimeoutId) {
      clearTimeout(this.reconnectTimeoutId);
      this.reconnectTimeoutId = null;
    }

    if (resetReconnectAttempts) {
      this.reconnectAttempts = 0;
    }

    this.updateStatus('disconnected');
  }

  /**
   * Retorna status atual da conexão
   */
  public getStatus(): SSEStatus {
    return this.status;
  }

  /**
   * Verifica se está conectado
   */
  public isConnected(): boolean {
    return this.status === 'connected';
  }

  /**
   * Retorna número de listeners ativos
   */
  public getListenerCount(): number {
    return (
      this.listenerCount('new-alert') +
      this.listenerCount('update-alert') +
      this.listenerCount('heartbeat')
    );
  }
}

// Exporta instância única (singleton)
export const sseService = SSEService.getInstance();
