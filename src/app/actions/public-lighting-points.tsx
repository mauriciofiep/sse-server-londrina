'use server';

import api from '~/services/api';

import { DefaultResponse } from '~/interfaces/api';
import { BuildUrlParams } from '~/misc/build-url-params';
import {
  ComponentModalFormData,
  ComponentModalRemoveFormData,
  LightingPoint,
  LightingPointFilters,
  LightingPointFormData,
} from '~/interfaces/public-lighting-point';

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

export async function storeLightingPointAction(
  payload: LightingPointFormData,
): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/store`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function updateLightingPointAction(
  id: number,
  payload: LightingPointFormData,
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

export async function addComponentToPoint(
  lighting_id: number,
  payload: ComponentModalFormData,
): Promise<DefaultResponse<ComponentModalFormData>> {
  const result = await api<ComponentModalFormData>(`${BASE_URL}/${lighting_id}/components`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function updateComponentToPoint(
  lighting_id: number,
  payload: ComponentModalFormData,
): Promise<DefaultResponse<ComponentModalFormData>> {
  const result = await api<ComponentModalFormData>(`${BASE_URL}/${lighting_id}/components`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function deleteComponentFromPoint(
  lighting_id: number,
  payload: ComponentModalRemoveFormData,
): Promise<DefaultResponse<ComponentModalRemoveFormData>> {
  const result = await api<ComponentModalRemoveFormData>(`${BASE_URL}/${lighting_id}/components`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
