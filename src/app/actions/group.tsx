'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import { Group, GroupFiltersProps, GroupFormData } from '~/interfaces/group';
import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

const BASE_ROUTE = '/groups';

export async function getGroupsAction(
  params: GroupFiltersProps = { page: 1, per_page: config.pagination.perPage as number },
): Promise<DefaultResponse<Group[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<Group[]>(`${BASE_ROUTE}?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showGroupAction(id: number): Promise<DefaultResponse<Group>> {
  const result = await api<Group>(`${BASE_ROUTE}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function DeleteGroupAction(
  id: number,
  confirmed: boolean = true,
): Promise<DefaultResponse<Group>> {
  const result = await api<Group>(`${BASE_ROUTE}/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({ confirmed }),
  });

  return result;
}

export async function StoreGroupAction(payload: GroupFormData): Promise<DefaultResponse<Group>> {
  const result = await api<Group>(`${BASE_ROUTE}/store`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function updateGroupAction(
  id: number,
  payload: GroupFormData,
): Promise<DefaultResponse<Group>> {
  const result = await api<Group>(`${BASE_ROUTE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}
