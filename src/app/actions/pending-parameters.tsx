'use server';

import api from '~/services/api';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  PendingParametersFiltersProps,
  PendingParametersProps,
} from '~/interfaces/pending-parameters';
import { BuildUrlParams } from '~/misc/build-url-params';

const BASE_ROUTE = '/parameter-pendings';

export async function listPendingParameters(
  params: PendingParametersFiltersProps = {
    page: 1,
    per_page: config.pagination.perPage as number,
  },
): Promise<DefaultResponse<PendingParametersProps[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<PendingParametersProps[]>(`${BASE_ROUTE}?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function deletePendingParameters(
  data: number[],
): Promise<DefaultResponse<PendingParametersProps>> {
  const result = await api<PendingParametersProps>(`${BASE_ROUTE}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({
      parameter_pending_id: data,
    }),
  });

  return result;
}

export async function resendPendingParameters(
  data: number[],
): Promise<DefaultResponse<PendingParametersProps>> {
  const result = await api<PendingParametersProps>(`${BASE_ROUTE}/retry`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({
      ids: data,
    }),
  });

  return result;
}
