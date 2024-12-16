'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListComponentsResponseData,
  GetComponentsParams,
  CreateComponentPayload,
  ComponentResponse,
  UpdateComponentPayload,
  ListComponentTypeResponseData,
} from '~/interfaces/components';
import api from '~/services/api';

export async function listAction(
  params: GetComponentsParams = {},
): Promise<ActionResult<ListComponentsResponseData>> {
  const { name = '', status = '', component_type_id = 0, page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (name) query.set('name', name);
  if (status) query.set('status', status);
  if (component_type_id) query.set('component_type_id', component_type_id.toString());
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListComponentsResponseData>(
    `/components?${query.toString()}`,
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
    const errorMessage = data?.message || error || 'Falha ao buscar componentes';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function listTypes(): Promise<ActionResult<ListComponentTypeResponseData>> {

  const { statusCode, data, error } = await api<ListComponentTypeResponseData>(
    `/components-types`,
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
    const errorMessage = data?.message || error || 'Falha ao buscar componentes';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function storeAction(payload: CreateComponentPayload): Promise<ActionResult<ComponentResponse>> {
  const { name, additional_information, component_type_id } = payload;
  const { statusCode, data, error } = await api<ComponentResponse>('/components/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, additional_information, component_type_id }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 201 && data) {
    return { success: true, message: 'Componente criado com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao criar componente';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function updateAction(
  id: number,
  payload: UpdateComponentPayload,
): Promise<ActionResult<ComponentResponse>> {
  const { name, additional_information, component_type_id, status } = payload;
  const { statusCode, data, error } = await api<ComponentResponse>(`/components/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ name, additional_information, component_type_id, status }),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Componente atualizado com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar componente';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function showAction(id: number): Promise<ActionResult<ComponentResponse>> {
  const { statusCode, data, error } = await api<ComponentResponse>(`/components/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Componente encontrado', statusCode, data: data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao buscar componente';
    return { success: false, error: errorMessage, statusCode };
  }
}
