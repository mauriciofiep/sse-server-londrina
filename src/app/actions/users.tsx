'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import { CreateUserPayload, GetUsersParams, UpdateUserPayload, User } from '~/interfaces/users';
import api from '~/services/api';

export async function listAction(params: GetUsersParams = {}): Promise<DefaultResponse<User[]>> {
  const {
    name = '',
    email = '',
    status = '',
    profile_id = 0,
    page = 1,
    per_page = config.pagination.perPage,
  } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (email) query.set('email', email);
  if (status) query.set('status', status);
  if (profile_id) query.set('profile_id', profile_id.toString());
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<User[]>(`/users?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeAction(payload: CreateUserPayload): Promise<DefaultResponse<User>> {
  const { name, email, profile_id } = payload;
  const result = await api<User>('/users/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, profile_id }),
  });

  return result;
}

export async function updateAction(
  id: number,
  payload: UpdateUserPayload,
): Promise<DefaultResponse<User>> {
  const { name, email, profile_id, status } = payload;
  const result = await api<User>(`/users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, email, profile_id, status }),
  });

  return result;
}

export async function showAction(id: number): Promise<DefaultResponse<User>> {
  const result = await api<User>(`/users/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
