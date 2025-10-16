import { QuantitativeReportEndpoint } from '~/app/actions/quantitative-report';
import { ReportConfig } from '~/interfaces/reports';

/**
 * Constantes dos endpoints de relatórios quantitativos
 * Centraliza os valores para facilitar manutenção
 */
export const QUANTITATIVE_ENDPOINTS = {
  POINTS_IP: 'points-ip',
  LUMINAIRES: 'luminaires',
  GATEWAY: 'gateway',
  REMOTE_MANAGEMENT_MODULE: 'remote-management-module',
  WIRING_THEFT_ALERT: 'wiring-theft-alert',
} as const satisfies Record<string, QuantitativeReportEndpoint>;

/**
 * Títulos dos relatórios quantitativos
 */
export const REPORT_TITLES: Record<QuantitativeReportEndpoint, string> = {
  [QUANTITATIVE_ENDPOINTS.POINTS_IP]: 'Relatório quantitativo de Pontos IP',
  [QUANTITATIVE_ENDPOINTS.LUMINAIRES]: 'Relatório quantitativo de Luminárias',
  [QUANTITATIVE_ENDPOINTS.GATEWAY]: 'Relatório quantitativo de Gateways',
  [QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE]:
    'Relatório quantitativo de Módulos de Telegestão',
  [QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT]: 'Relatório de alertas de furto de fiação',
};

/**
 * Labels das colunas de cada relatório
 */
export const REPORT_COLUMN_LABELS: Record<QuantitativeReportEndpoint, string> = {
  [QUANTITATIVE_ENDPOINTS.POINTS_IP]: 'Tipo de Ponto IP',
  [QUANTITATIVE_ENDPOINTS.LUMINAIRES]: 'Modelo',
  [QUANTITATIVE_ENDPOINTS.GATEWAY]: 'Tipo',
  [QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE]: 'Tipo',
  [QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT]: 'Status',
};

/**
 * Ordem de execução dos relatórios
 */
export const REPORTS_ORDER: QuantitativeReportEndpoint[] = [
  QUANTITATIVE_ENDPOINTS.POINTS_IP,
  QUANTITATIVE_ENDPOINTS.LUMINAIRES,
  QUANTITATIVE_ENDPOINTS.GATEWAY,
  QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE,
  QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT,
];

export const REPORT_CONFIGS: ReportConfig[] = [
  {
    id: QUANTITATIVE_ENDPOINTS.POINTS_IP,
    title: REPORT_TITLES[QUANTITATIVE_ENDPOINTS.POINTS_IP],
  },
  {
    id: QUANTITATIVE_ENDPOINTS.LUMINAIRES,
    title: REPORT_TITLES[QUANTITATIVE_ENDPOINTS.LUMINAIRES],
  },
  {
    id: QUANTITATIVE_ENDPOINTS.GATEWAY,
    title: REPORT_TITLES[QUANTITATIVE_ENDPOINTS.GATEWAY],
  },
  {
    id: QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE,
    title: REPORT_TITLES[QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE],
  },
  {
    id: QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT,
    title: REPORT_TITLES[QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT],
  },
];
