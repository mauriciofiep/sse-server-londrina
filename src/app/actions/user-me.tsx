'use server';

import { DefaultResponse } from '~/interfaces/api';
import { UpdateUserMePayload, User } from '~/interfaces/users';
import api from '~/services/api';

export async function showAction(): Promise<DefaultResponse<User>> {
  const result = await api<User>('/users/me', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateAction(payload: UpdateUserMePayload): Promise<DefaultResponse<User>> {
  const result = await api<User>('/users/me', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
