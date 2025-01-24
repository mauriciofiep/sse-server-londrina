'use server';

import { ActionResult } from '~/interfaces/api';
import { UserResponse, UpdateUserMePayload } from '~/interfaces/users';
import api from '~/services/api';

export async function showAction(): Promise<ActionResult<UserResponse>> {
  console.log('showAction UserMe');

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

export async function updateAction(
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
