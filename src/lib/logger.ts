/**
 * Sistema de Logger Condicional
 *
 * Controla a exibição de logs baseado no ambiente de execução.
 * Em produção, apenas logs críticos (info/error) são exibidos.
 * Em desenvolvimento, todos os logs incluindo debug são exibidos.
 */

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Tipos de log disponíveis
 */
export const logger = {
  /**
   * Logs informativos críticos - SEMPRE são exibidos (dev e prod)
   * Use para: inicializações, eventos importantes, métricas de sistema
   */
  info: (message: string, ...args: unknown[]): void => {
    console.log(message, ...args);
  },

  /**
   * Logs de erro - SEMPRE são exibidos (dev e prod)
   * Use para: erros, exceções, falhas críticas
   */
  error: (message: string, ...args: unknown[]): void => {
    console.error(message, ...args);
  },

  /**
   * Logs de debug - APENAS em desenvolvimento
   * Use para: debug detalhado, informações verbosas, tracking de fluxo
   */
  debug: (message: string, ...args: unknown[]): void => {
    if (isDevelopment) {
      console.log(message, ...args);
    }
  },

  /**
   * Logs de warning - SEMPRE são exibidos (dev e prod)
   * Use para: avisos, situações anormais mas não críticas
   */
  warn: (message: string, ...args: unknown[]): void => {
    console.warn(message, ...args);
  },
};

/**
 * Helper para logging condicional em blocos
 * Útil quando você quer fazer múltiplos logs de debug juntos
 */
export const debugLog = (callback: () => void): void => {
  if (isDevelopment) {
    callback();
  }
};
