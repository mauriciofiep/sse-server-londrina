import { REPORT_COLUMN_LABELS, REPORT_CONFIGS } from '~/constants/reports';
import { QuantitativeReportTotal } from '~/interfaces/reports';

/**
 * Retorna o label da coluna baseado no título do relatório
 */
export function getColumnLabel(reportTitle: string): string {
  const config = REPORT_CONFIGS.find((c) => c.title === reportTitle);
  return config ? REPORT_COLUMN_LABELS[config.id] : 'Tipo';
}

/**
 * Verifica se o relatório é do tipo "alertas de furto"
 */
export function isTheftAlertReport(reportTitle: string): boolean {
  return reportTitle.includes('alertas de furto');
}

/**
 * Retorna o valor numérico do total (quantity)
 * Suporta tanto número simples quanto objeto QuantitativeReportTotal
 */
export function getTotalValue(total: number | QuantitativeReportTotal): number {
  return typeof total === 'number' ? total : total.quantity;
}

/**
 * Retorna o percentual do total
 * Usado apenas para relatórios de alertas de furto
 */
export function getTotalPercentage(total: QuantitativeReportTotal): number {
  return total.percentage;
}
