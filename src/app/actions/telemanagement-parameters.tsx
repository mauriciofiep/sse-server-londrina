'use server';

import { DefaultResponse } from '~/interfaces/api';
import { GetTelemanagementParams, Telemanagement } from '~/interfaces/telemanagement-params';
import api from '~/services/api';

export async function getTelemanagementsAction(
  params: GetTelemanagementParams = {},
): Promise<DefaultResponse<Telemanagement[]>> {
  const { description = '', status = '', page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (description) query.set('description', description);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Telemanagement[]>(`/telemanagement-parameters?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
