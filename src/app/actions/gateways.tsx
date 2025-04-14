'use server';

import { DefaultResponse } from '~/interfaces/api';
import { Gateway, GatewayFiltersProps } from '~/interfaces/gateways';
import { BuildUrlParams } from '~/misc/build-url-params';
// import api from '~/services/api';

export async function getGatewaysAction(
  params: GatewayFiltersProps = { page: 1, per_page: 10 },
): Promise<DefaultResponse<Gateway[]>> {
  const query = BuildUrlParams({ ...params });
  console.log(query);

  // const result = await api<Gateway[]>(`/telemanagement-parameters?${query.toString()}`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });

  // return result;
  const response: DefaultResponse<Gateway[]> = {
    success: true,
    statusCode: 200,
    data: [
      {
        id: 1,
        code: 1001,
        status: 1,
        firmware_version: 'v1.0.0',
        public_lighting_point: {
          id: 'plp-001',
          code: 'PLP1001',
          tag: 'Tag-A1',
          location: 'Rua das Flores, 123',
        },
        created_at: '2025-04-14T10:00:00Z',
      },
      {
        id: 2,
        code: 1002,
        status: 0,
        firmware_version: 'v1.1.2',
        public_lighting_point: {
          id: 'plp-002',
          code: 'PLP1002',
          tag: 'Tag-B2',
          location: 'Av. Central, 456',
        },
        updated_at: '2025-04-13T18:45:00Z',
      },
      {
        id: 3,
        code: 1003,
        status: 1,
        firmware_version: 'v2.0.1',
        public_lighting_point: {
          id: 'plp-003',
          code: 'PLP1003',
          tag: 'Tag-C3',
          notes: 'Instalado próximo à escola',
        },
        notes: 'Atualizado com novo firmware',
      },
    ],
    links: {
      first: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/gateways?page=1',
      last: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/gateways?page=1',
      prev: null,
      next: null,
    },
    meta: {
      current_page: 1,
      from: 1,
      last_page: 1,
      links: [
        {
          url: null,
          label: '&laquo; Anterior',
          active: false,
        },
        {
          url: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/gateways?page=1',
          label: '1',
          active: true,
        },
        {
          url: null,
          label: 'Próximo &raquo;',
          active: false,
        },
      ],
      path: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/gateways',
      per_page: 25,
      to: 3,
      total: 3,
    },
  };

  return response;
}
