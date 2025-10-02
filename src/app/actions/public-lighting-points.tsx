'use server';

import api from '~/services/api';

import { ApiOptions, DefaultResponse } from '~/interfaces/api';
import { Luminaire } from '~/interfaces/luminaires';
import {
  ComponentModalFormData,
  ComponentModalRemoveFormData,
  ComponentPointType,
  ComponentsProps,
  LightingPoint,
  LightingPointFilters,
  PointTelemetryReceivedData,
  PointTelemetryReceivedFilters,
  ResponseShowBindToComponent,
} from '~/interfaces/public-lighting-point';
import { BuildUrlParams } from '~/misc/build-url-params';
import { bulkEditPointsFormData } from '~/validations/public-lighting-point';
import {
  ConsumptionData,
  ConsumptionFormFilters,
} from '../(admin)/public-lighting-points/components/telemetries/consumption/interfaces';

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
  payload: FormData,
): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/store`, {
    method: 'POST',
    body: payload,
  });

  return result;
}

export async function updateLightingPointAction(
  id: number,
  payload: FormData,
): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/${id}`, {
    method: 'POST',
    body: payload,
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

// Components
export async function listComponentsPoint(id: number): Promise<DefaultResponse<ComponentsProps[]>> {
  const result = await api<ComponentsProps[]>(`${BASE_URL}/${id}/list/components`, {
    method: 'GET',
  });

  return result;
}

export async function showComponentsPoint({
  point_id,
  type,
  mode,
  pivot_id,
}: {
  point_id: number;
  type: ComponentPointType;
  mode: 'update' | 'view' | 'create';
  pivot_id: number;
}): Promise<DefaultResponse<ResponseShowBindToComponent | Luminaire>> {
  let url = '';
  let options: ApiOptions = {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  };

  switch (type) {
    case 'module':
    case 'gateway':
    case 'luminaire':
      const query = new URLSearchParams({
        component_type: type,
        pivot_id: String(pivot_id),
      }).toString();

      if (type === 'luminaire' && mode === 'view') {
        url = `/luminaires/${pivot_id}`;
      } else {
        url = `/public-lighting-points/${point_id}/components?${query}`;
      }

      options = {
        ...options,
      };
      break;

    case 'components':
      url = `/components/${pivot_id}`;
      break;

    default:
      throw new Error(`Tipo inválido: ${type}`);
  }

  const result = await api<ResponseShowBindToComponent | Luminaire>(url, options);

  return result;
}

// Listagem de pontos ornamentais lincado ao ponto de compando
export async function listLinkedOrnamentalPoints(
  point_id: number,
): Promise<DefaultResponse<LightingPoint[]>> {
  const result = await api<LightingPoint[]>(`${BASE_URL}/${point_id}/children`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function createLinkedOrnamentalPoints(
  point: LightingPoint,
  points: number[],
): Promise<DefaultResponse<LightingPoint[]>> {
  const result = await api<LightingPoint[]>(`${BASE_URL}/${point.id}/children/bind`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({
      public_lighting_point_id: points,
    }),
  });

  return result;
}

export async function deleteLinkedOrnamentalPoints(
  point: LightingPoint,
  points: number[],
): Promise<DefaultResponse<LightingPoint[]>> {
  const result = await api<LightingPoint[]>(`${BASE_URL}/${point.id}/children/unbind`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({
      public_lighting_point_id: points,
    }),
  });

  return result;
}

export async function storeBulkPointEdit(
  payload: bulkEditPointsFormData,
): Promise<DefaultResponse<{ message: string }>> {
  const result = await api<{ message: string }>(`${BASE_URL}/components/sync`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

// Telemetrias de dados recebidos
export async function listPointTelemetryReceivedData(
  point_id: number,
  params: PointTelemetryReceivedFilters = {},
): Promise<DefaultResponse<PointTelemetryReceivedData[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<PointTelemetryReceivedData[]>(
    `${BASE_URL}/${point_id}/telemetries/received?${query}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  return result;
}

// Telemetrias de dados consumo
export async function getPointTelemetryConsumptionData(
  point_id: number,
  params: ConsumptionFormFilters = {},
): Promise<DefaultResponse<ConsumptionData>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<ConsumptionData>(`${BASE_URL}/${point_id}/power-consumption?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
