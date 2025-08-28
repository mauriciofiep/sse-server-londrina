import { format as formatDate, parseISO } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

/**
 * Parâmetros para formatação de data da API
 */
export interface ApiFormatDateParams {
  /** Data no formato ISO string (ex: "2025-07-22 13:08:33+00") */
  date: string | null | undefined;
  /** Padrão de formatação da data. Padrão: "dd/MM/yyyy HH:mm:ss" */
  format?: string;
  /** Se true, mantém a data no padrão UTC. Se false, converte para timezone do usuário. Padrão: false */
  useUtc?: boolean;
  /** Timezone customizado (ex: "America/Sao_Paulo"). Se não informado, usa o timezone do navegador */
  timeZone?: string;
  /** Valor de fallback caso a data seja inválida ou nula. Padrão: "--" */
  fallback?: string;
}

/**
 * Formata uma data recebida da API para o padrão especificado
 *
 * @description
 * Esta função recebe uma data no formato UTC da API e a formata conforme necessário.
 * Por padrão, converte a data UTC para o timezone local do usuário.
 *
 * @param params - Parâmetros de formatação
 * @returns Data formatada como string
 *
 * @example
 * ```typescript
 * // Formato padrão no timezone do usuário
 * apiFormatDate({ date: '2025-07-22 13:08:33+00' })
 * // Resultado: "22/07/2025 10:08:33" (assumindo GMT-3)
 *
 * // Formato customizado
 * apiFormatDate({ date: '2025-07-22 13:08:33+00', format: 'dd/MM/yyyy' })
 * // Resultado: "22/07/2025"
 *
 * // Manter em UTC
 * apiFormatDate({ date: '2025-07-22 13:08:33+00', useUtc: true })
 * // Resultado: "22/07/2025 13:08:33"
 * ```
 */
export const apiFormatDate = ({
  date,
  format = 'dd/MM/yyyy HH:mm:ss',
  useUtc = false,
  timeZone,
  fallback = '--',
}: ApiFormatDateParams): string => {
  try {
    if (!date) return fallback;

    const parsedDate = parseISO(date);

    if (useUtc) {
      return formatDate(parsedDate, format);
    }

    const userTimezone = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zonedDate = toZonedTime(parsedDate, userTimezone);

    return formatDate(zonedDate, format);
  } catch {
    return fallback;
  }
};
