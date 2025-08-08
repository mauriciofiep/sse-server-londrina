'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  Component,
  ComponentType,
  CreateComponentPayload,
  GetComponentsParams,
  UpdateComponentPayload,
} from '~/interfaces/components';
import api from '~/services/api';

export async function listAction(
  params: GetComponentsParams = {},
): Promise<DefaultResponse<Component[]>> {
  const {
    name = '',
    status = '',
    component_type_id = 0,
    page = 1,
    per_page = config.pagination.perPage,
  } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (status) query.set('status', status);
  if (component_type_id) query.set('component_type_id', component_type_id.toString());
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Component[]>(`/components?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function listTypes(): Promise<DefaultResponse<ComponentType[]>> {
  const result = await api<ComponentType[]>(`/component-types`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeAction(
  payload: CreateComponentPayload,
): Promise<DefaultResponse<Component>> {
  const { name, additional_information, component_type_id } = payload;
  const result = await api<Component>('/components/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, additional_information, component_type_id }),
  });

  return result;
}

export async function updateAction(
  id: number,
  payload: UpdateComponentPayload,
): Promise<DefaultResponse<Component>> {
  const { name, additional_information, component_type_id, status } = payload;
  const result = await api<Component>(`/components/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, additional_information, component_type_id, status }),
  });

  return result;
}

export async function showAction(id: number): Promise<DefaultResponse<Component>> {
  const result = await api<Component>(`/components/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function listComponentsByType(
  type_id: ComponentType['id'],
): Promise<DefaultResponse<Component[]>> {
  const result = await api<Component[]>(`/components/component-types/${type_id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

// TODO: Replace with real API endpoint when available
export async function getBulkPointsComponents(
  pointIds: number[],
): Promise<DefaultResponse<ComponentType[]>> {
  console.log('Fetching components for points:', pointIds);

  // Simulate API call - remove when real endpoint is available
  const mockResponse: DefaultResponse<ComponentType[]> = {
    success: true,
    statusCode: 200,
    data: [
      { id: 1, name: 'Arruela', status: 1 },
      { id: 2, name: 'Braço', status: 1 },
      { id: 3, name: 'Cabeçote', status: 1 },
      { id: 4, name: 'Contator', status: 1 },
      { id: 5, name: 'Dispositivo de proteção', status: 1 },
    ],
    message: 'Componentes carregados com sucesso',
  };

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return mockResponse;

  // Real implementation when endpoint is ready:
  // const result = await api<ComponentType[]>(`/public-lighting-points/bulk-components?point_ids=${point_ids.join(',')}`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });
  // return result;
}
