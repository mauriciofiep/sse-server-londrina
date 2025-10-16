'use server';

import { DefaultResponse } from '~/interfaces/api';
import { QuantitativeReportResponseData } from '~/interfaces/reports';
import api from '~/services/api';

const BASE_URL = '/reports/quantity';

export type QuantitativeReportEndpoint =
  | 'points-ip'
  | 'luminaires'
  | 'gateway'
  | 'remote-management-module'
  | 'wiring-theft-alert';

export async function getQuantitativeReport(
  endpoint: QuantitativeReportEndpoint,
): Promise<DefaultResponse<QuantitativeReportResponseData>> {
  const result = await api<QuantitativeReportResponseData>(`${BASE_URL}/${endpoint}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
