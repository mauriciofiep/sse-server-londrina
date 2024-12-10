'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListProfilesResponseData,
  GetProfilesParams,
  CreateProfilePayload,
  UpsertProfileResponse,
  GroupedPermission,
  PermissionsResponse,
  UpdateProfilePayload,
} from '~/interfaces/profiles';
import api from '~/services/api';

export async function getProfilesAction(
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

export async function getPermissionsAction(): Promise<ActionResult<GroupedPermission[]>> {
  const { statusCode, data, error } = await api<PermissionsResponse>(
    `/permissions?name=&per_page=100`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    // Agrupar permissões por "group_identifier"
    const grouped: Record<string, GroupedPermission> = {};

    for (const perm of data.data!) {
      if (!grouped[perm.group_identifier]) {
        grouped[perm.group_identifier] = {
          group: perm.group,
          group_identifier: perm.group_identifier,
          permissions: [],
        };
      }
      grouped[perm.group_identifier].permissions.push({ name: perm.name, label: perm.label });
    }

    const groupedPermissions = Object.values(grouped);

    return { success: true, message: 'Busca bem-sucedida', statusCode, data: groupedPermissions };
  } else {
    // Captura a mensagem de erro da API
    const errorMessage = data?.message || error || 'Falha ao buscar permissões';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function createProfileAction(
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

export async function updateProfileAction(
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
export async function getProfileAction(
  id: number,
): Promise<ActionResult<UpsertProfileResponse['data']>> {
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
