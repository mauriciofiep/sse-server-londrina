'use server';

import { ActionResult } from '~/interfaces/api';
import { GroupedPermission, PermissionsResponse } from '~/interfaces/profiles';
import api from '~/services/api';

export async function listAction(): Promise<ActionResult<GroupedPermission[]>> {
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
