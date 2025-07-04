'use server';

import { DefaultResponse } from '~/interfaces/api';
import {
  OperationModeTemporary,
  TemporaryFiltersProps,
  TemporaryPublicLightingPoint,
  UpdateModeTemporaryPayload,
} from '~/interfaces/operation-mode-temporary';
import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

const BASE_URL = '/operating-mode/temporary';
export async function listTemporaryAction(
  params: TemporaryFiltersProps = {},
): Promise<DefaultResponse<OperationModeTemporary[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<OperationModeTemporary[]>(`${BASE_URL}?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function DeleteTemporaryAction(
  id: number,
  confirm: boolean = false,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({ confirm }),
  });

  return result;
}

export async function showTemporaryAction(
  id: number,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`${BASE_URL}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateTemporaryAction(
  id: number,
  payload: UpdateModeTemporaryPayload,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function showTemporaryPublicLightingPointsAction(
  ids: number[],
): Promise<DefaultResponse<TemporaryPublicLightingPoint[]>> {
  const result = await api<TemporaryPublicLightingPoint[]>(`${BASE_URL}/public-lighting-points`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({
      public_lighting_point_id: ids,
    }),
  });

  return result;
}

export async function StoreTemporaryAction(
  payload: UpdateModeTemporaryPayload,
): Promise<DefaultResponse<OperationModeTemporary>> {
  console.log('Storing temporary action with payload:', payload);
  const result = await api<OperationModeTemporary>(`${BASE_URL}/store`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  console.log(result);
  return result;
}
