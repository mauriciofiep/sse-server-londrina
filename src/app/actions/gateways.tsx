'use server';

import { DefaultResponse } from '~/interfaces/api';
import { Gateway, GatewayFiltersProps } from '~/interfaces/gateways';
import { BuildUrlParams } from '~/misc/build-url-params';
import { cleanMacAddress } from '~/misc/format';
import api from '~/services/api';

const BASE_ROUTE = '/remote-management-module';

export async function getGatewaysAction(
  params: GatewayFiltersProps = { page: 1, per_page: 10 },
): Promise<DefaultResponse<Gateway[]>> {
  const { mac, ...rest } = params;

  const queryParams: GatewayFiltersProps = {
    ...rest,
    ...(mac ? { mac: cleanMacAddress(mac) } : {}),
  };

  const query = BuildUrlParams({ ...queryParams });
  console.log(query);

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
