import { QUANTITATIVE_ENDPOINTS, REPORT_CONFIGS } from '~/constants/reports';
import {
  GatewayResponse,
  LuminairesResponse,
  ModulesResponse,
  PointsIPResponse,
  QuantitativeReport,
  QuantitativeReportResponseData,
  TheftAlertsResponse,
} from '~/interfaces/reports';

export function transformApiResponsesToReports(
  responses: QuantitativeReportResponseData[],
): QuantitativeReport[] {
  return responses.map((apiData, index) => {
    const config = REPORT_CONFIGS[index];

    switch (config.id) {
      case QUANTITATIVE_ENDPOINTS.GATEWAY: {
        const data = apiData as GatewayResponse;
        return {
          type: config.id,
          title: config.title,
          items: [{ name: 'Gateway', quantity: data.gateways }],
          total: data.gateways,
        };
      }

      case QUANTITATIVE_ENDPOINTS.REMOTE_MANAGEMENT_MODULE: {
        const data = apiData as ModulesResponse;
        return {
          type: config.id,
          title: config.title,
          items: [{ name: 'Módulos de Telegestão', quantity: data.remote_management_modules }],
          total: data.remote_management_modules,
        };
      }

      case QUANTITATIVE_ENDPOINTS.WIRING_THEFT_ALERT: {
        const data = apiData as TheftAlertsResponse;
        return {
          type: config.id,
          title: config.title,
          items: data.items.map((item) => ({
            name: item.status_label,
            quantity: item.quantity,
            percentage: item.percentage,
          })),
          total: data.total,
        };
      }

      case QUANTITATIVE_ENDPOINTS.POINTS_IP: {
        const data = apiData as PointsIPResponse;
        return {
          type: config.id,
          title: config.title,
          items: data.items.map((item) => ({
            name: item.point_type,
            quantity: item.quantity,
          })),
          total: data.total,
        };
      }

      case QUANTITATIVE_ENDPOINTS.LUMINAIRES: {
        const data = apiData as LuminairesResponse;
        return {
          type: config.id,
          title: config.title,
          items: data.items.map((item) => ({
            name: item.model,
            quantity: item.quantity,
          })),
          total: data.total,
        };
      }

      default:
        throw new Error(`Formato de resposta não reconhecido para o relatório: ${config.id}`);
    }
  });
}
