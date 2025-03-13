'use server';

import { DefaultResponse } from '~/interfaces/api';
import { GroupedPermission, Permission } from '~/interfaces/profiles';
import api from '~/services/api';

export async function listAction(): Promise<DefaultResponse<GroupedPermission[]>> {
  const result = await api<Permission[]>(`/permissions?name=&per_page=100`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (result.success && result.data) {
    // Agrupar permissões por "group_identifier"
    const grouped: Record<string, GroupedPermission> = {};

    for (const perm of result.data) {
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

    return {
      success: true,
      message: 'Busca bem-sucedida',
      statusCode: result.statusCode,
      data: groupedPermissions,
    };
  } else {
    // Captura a mensagem de erro da API
    const errorMessage = result?.message || result.error || 'Falha ao buscar permissões';
    return { success: false, error: errorMessage, statusCode: result.statusCode };
  }
}
