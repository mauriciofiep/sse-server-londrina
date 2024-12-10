'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListUsersResponseData,
  GetUsersParams,
  CreateUserPayload,
  UserResponse,
  UpdateUserPayload,
  UpdateUserMePayload,
} from '~/interfaces/users';
import api from '~/services/api';

export async function getUsersAction(
  params: GetUsersParams = {},
): Promise<ActionResult<ListUsersResponseData>> {
  const { name = '', email = '', status = '', profile_id = 0, page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (email) query.set('email', email);
  if (status) query.set('status', status);
  if (profile_id) query.set('profile_id', profile_id.toString());
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListUsersResponseData>(
    `/users?${query.toString()}`,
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
    const errorMessage = data?.message || error || 'Falha ao buscar usuários';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function createUserAction(
  payload: CreateUserPayload,
): Promise<ActionResult<UserResponse>> {
  const { name, email, profile_id } = payload;
  const { statusCode, data, error } = await api<UserResponse>('/users/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, profile_id }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 201 && data) {
    return { success: true, message: 'Usuário criado com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao criar usuário';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function updateUserAction(
  id: number,
  payload: UpdateUserPayload,
): Promise<ActionResult<UserResponse>> {
  const { name, email, profile_id, status } = payload;
  const { statusCode, data, error } = await api<UserResponse>(`/users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, profile_id, status }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Usuário atualizado com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar usuário';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function getUserAction(id: number): Promise<ActionResult<UserResponse>> {
  const { statusCode, data, error } = await api<UserResponse>(`/users/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Usuário encontrado', statusCode, data: data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao buscar usuário';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function getUserMeAction(): Promise<ActionResult<UserResponse>> {
  const { statusCode, data, error } = await api<UserResponse>('/users/me', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Usuário encontrado', statusCode, data: data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao buscar usuário';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function updateUserMeAction(
  payload: UpdateUserMePayload,
): Promise<ActionResult<UserResponse>> {
  const { name, email, password, password_confirmation } = payload;
  const { statusCode, data, error } = await api<UserResponse>('/users/me', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, password, password_confirmation }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Usuário atualizado com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar usuário';
    return { success: false, error: errorMessage, statusCode };
  }
}
