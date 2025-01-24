'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListProfilesResponseData,
  GetProfilesParams,
  CreateProfilePayload,
  UpsertProfileResponse,
  UpdateProfilePayload,
} from '~/interfaces/profiles';
import api from '~/services/api';

export async function listAction(
  params: GetProfilesParams = {},
): Promise<ActionResult<ListProfilesResponseData>> {
  const { name = '', status = '', page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListProfilesResponseData>(
    `/profiles?${query.toString()}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (error) {
    // Retorne o erro e o statusCode
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Busca bem-sucedida', statusCode, data: data };
  } else {
    // Captura a mensagem de erro da API
    const errorMessage = data?.message || error || 'Falha ao buscar perfis';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function storeAction(
  payload: CreateProfilePayload,
): Promise<ActionResult<UpsertProfileResponse>> {
  const { name, permissions } = payload;

  const response = await api<UpsertProfileResponse>('/profiles/store', {
    method: 'POST',
    body: JSON.stringify({ name, permissions }),
  });

  if (response.error) {
    return { success: false, error: response.error, statusCode: response.statusCode };
  }

  return { success: true, data: response.data, message: 'Cadastrado com sucesso', statusCode: 200 };
}

export async function updateAction(
  payload: UpdateProfilePayload,
): Promise<ActionResult<UpsertProfileResponse>> {
  const { id, name, status, permissions } = payload;
  const { statusCode, data, error } = await api<UpsertProfileResponse>(`/profiles/${id}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, status, permissions }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return {
      success: true,
      message: data.message || 'Atualizado com sucesso',
      statusCode,
      data: data,
    };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar perfil';
    return { success: false, error: errorMessage, statusCode };
  }
}

// Buscar perfil pelo id
export async function showAction(id: number): Promise<ActionResult<UpsertProfileResponse['data']>> {
  console.log('showAction Profile ', id);

  const { statusCode, data, error } = await api<UpsertProfileResponse>(`/profiles/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Perfil obtido com sucesso', statusCode, data: data.data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao obter o perfil';
    return { success: false, error: errorMessage, statusCode };
  }
}
