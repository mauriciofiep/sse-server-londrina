'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateGatewayPayload,
  Gateway,
  GatewayFiltersProps,
  UpdateGatewayPayload,
} from '~/interfaces/gateways';
import { ModulePublicLightingPoint } from '~/interfaces/modules';
import { BuildUrlParams } from '~/misc/build-url-params';
import { cleanMacAddress } from '~/misc/format';
import api from '~/services/api';

const BASE_ROUTE = '/gateways';

export async function getGatewaysAction(
  params: GatewayFiltersProps = { page: 1, per_page: config.pagination.perPage as number },
): Promise<DefaultResponse<Gateway[]>> {
  const { mac, ...rest } = params;

  const queryParams: GatewayFiltersProps = {
    ...rest,
    ...(mac ? { mac: cleanMacAddress(mac) } : {}),
  };

  const query = BuildUrlParams({ ...queryParams });

  const result = await api<Gateway[]>(`${BASE_ROUTE}?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showGatewayAction(id: number): Promise<DefaultResponse<Gateway>> {
  const result = await api<Gateway>(`${BASE_ROUTE}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showGatewayHistoryAction(
  id: number | string,
): Promise<DefaultResponse<ModulePublicLightingPoint[]>> {
  const result = await api<ModulePublicLightingPoint[]>(`${BASE_ROUTE}/history/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });
  return result;
}

export async function updateGatewayAction(
  id: number,
  payload: UpdateGatewayPayload,
): Promise<DefaultResponse<Gateway>> {
  const result = await api<Gateway>(`/gateways/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function StoreGatewayAction(
  payload: CreateGatewayPayload,
): Promise<DefaultResponse<Gateway>> {
  const result = await api<Gateway>(`/gateways/store`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
