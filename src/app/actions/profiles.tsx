'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateProfilePayload,
  GetProfilesParams,
  Profile,
  UpdateProfilePayload,
} from '~/interfaces/profiles';
import api from '~/services/api';

export async function listAction(
  params: GetProfilesParams = {},
): Promise<DefaultResponse<Profile[]>> {
  const { name = '', status = '', page = 1, per_page = config.pagination.perPage } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Profile[]>(`/profiles?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeAction(
  payload: CreateProfilePayload,
): Promise<DefaultResponse<Profile>> {
  const response = await api<Profile>('/profiles/store', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (response.error) {
    return { success: false, error: response.error, statusCode: response.statusCode };
  }

  return { success: true, data: response.data, message: 'Cadastrado com sucesso', statusCode: 200 };
}

export async function updateAction(
  payload: UpdateProfilePayload,
): Promise<DefaultResponse<Profile>> {
  const { id, name, status, permissions } = payload;
  const result = await api<Profile>(`/profiles/${id}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, status, permissions }),
  });

  return result;
}

// Buscar perfil pelo id
export async function showAction(id: number): Promise<DefaultResponse<Profile>> {
  const result = await api<Profile>(`/profiles/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
