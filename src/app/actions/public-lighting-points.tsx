'use server';

import api from '~/services/api';

import { DefaultResponse } from '~/interfaces/api';
import { BuildUrlParams } from '~/misc/build-url-params';
import { LightingPoint, LightingPointFilters } from '~/interfaces/public-lighting-point';

const BASE_URL = '/public-lighting-points';

export async function listLightingPointAction(
  params: LightingPointFilters = {},
): Promise<DefaultResponse<LightingPoint[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<LightingPoint[]>(`${BASE_URL}?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showLightingPointAction(id: number): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateLightingPointAction(
  id: number,
  payload: LightingPoint,
): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
