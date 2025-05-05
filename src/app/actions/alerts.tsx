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

export async function showAlertAction(id: number): Promise<DefaultResponse<AlertProps>> {
  const result = await api<AlertProps>(`${BASE_ROUTE}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateAlertStatusAction(
  id: number,
  payload: { status: number },
): Promise<DefaultResponse<AlertProps>> {
  const result = await api<AlertProps>(`${BASE_ROUTE}/${id}/analysis`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
