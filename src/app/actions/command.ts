'use server';

import { DefaultResponse } from '~/interfaces/api';
import { CommandData, CommandStatusResponse } from '~/interfaces/commands';
import api from '~/services/api';

const BASE_URL = '/commands';

export async function sendCommand(
  payload: CommandData,
): Promise<DefaultResponse<{ message: string }>> {
  const result = await api<{ message: string }>(`${BASE_URL}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return result;
}

export async function showCommandStatus(): Promise<DefaultResponse<CommandStatusResponse>> {
  const result = await api<CommandStatusResponse>(`${BASE_URL}/status`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
  });
  return result;
}

export async function cancelCommand(): Promise<DefaultResponse<{ message: string }>> {
  const result = await api<{ message: string }>(`${BASE_URL}/cancel`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
  });
  return result;
}

export async function clearCommandStatus(): Promise<DefaultResponse<{ message: string }>> {
  const result = await api<{ message: string }>(`${BASE_URL}/cleanup`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });
  return result;
}
