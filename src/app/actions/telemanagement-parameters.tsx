'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateTelemanagementPayload,
  GetTelemanagementParams,
  Telemanagement,
  UpdateTelemanagementPayload,
} from '~/interfaces/telemanagement-params';
import api from '~/services/api';

export async function getTelemanagementsAction(
  params: GetTelemanagementParams = {},
): Promise<DefaultResponse<Telemanagement[]>> {
  const { description = '', status = '', page = 1, per_page = config.pagination.perPage } = params;
  const query = new URLSearchParams();
  if (description) query.set('description', description);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Telemanagement[]>(`/telemanagement-parameters?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeTelemanagementAction(
  payload: CreateTelemanagementPayload,
): Promise<DefaultResponse<Telemanagement>> {
  const { description, lux_to_turn_off_the_lamp, lux_to_turn_on_the_lamp, time_to_send_status } =
    payload;
  const result = await api<Telemanagement>('/telemanagement-parameters/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      description,
      lux_to_turn_off_the_lamp,
      lux_to_turn_on_the_lamp,
      time_to_send_status,
    }),
  });

  return result;
}

export async function showTelemanagementAction(
  id: number,
): Promise<DefaultResponse<Telemanagement>> {
  const result = await api<Telemanagement>(`/telemanagement-parameters/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateTelemanagementAction(
  id: number,
  payload: UpdateTelemanagementPayload,
): Promise<DefaultResponse<Telemanagement>> {
  const result = await api<Telemanagement>(`/telemanagement-parameters/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
