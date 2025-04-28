'use server';
import api from '~/services/api';

import { DefaultResponse } from '~/interfaces/api';
import { BuildUrlParams } from '~/misc/build-url-params';
import { AlertFiltersProps, AlertProps } from '~/interfaces/alerts';

const BASE_ROUTE = '/alerts';
export async function getAlertsAction(
  params: AlertFiltersProps = {},
): Promise<DefaultResponse<AlertProps[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<AlertProps[]>(`${BASE_ROUTE}?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
