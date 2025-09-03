'use server';

import { DefaultResponse } from '~/interfaces/api';
import { DefaultFiltersProps } from '~/interfaces/default-filters-props';
import { FirmwareProps } from '~/interfaces/firmware';
import { BuildUrlParams } from '~/misc/build-url-params';

// const BASE_URL = '';
export async function listFirmware(
  params: DefaultFiltersProps = {},
): Promise<DefaultResponse<FirmwareProps[]>> {
  const query = BuildUrlParams({ ...params });
  // const result = await api<FirmwareProps[]>(`${BASE_URL}?query`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });
  // return result;
  console.log('filtros:', query);
  return {
    success: true,
    statusCode: 200,
    data: [
      {
        id: 1,
        name: 'MOTD-TG-0020000001',
        version: '2.2',
        user: null,
        status: 0, // InTest
        date: null, // ainda em teste, sem data
        observation: null,
      },
      {
        id: 2,
        name: 'MOTD-TG-0020000002',
        version: '2.1',
        user: { id: 1, name: 'Maria de Souza' },
        status: 1, // Approved
        date: '2025-07-08T14:00:00Z',
        observation: 'Represents version 1.0',
      },
      {
        id: 3,
        name: 'MOTD-TG-0020000003',
        version: '2.0',
        user: { id: 1, name: 'Maria de Souza' },
        status: 2, // Rejected
        date: '2025-07-08T14:05:00Z',
        observation: null,
      },
      {
        id: 4,
        name: 'MOTD-TG-0020000004',
        version: '1.9',
        user: { id: 2, name: 'João Pereira' },
        status: 1, // Approved
        date: '2025-07-05T09:30:00Z',
        observation: 'Critical fix applied',
      },
      {
        id: 5,
        name: 'MOTD-TG-0020000005',
        version: '1.8',
        user: { id: 3, name: 'Ana Costa' },
        status: 2, // Rejected
        date: '2025-07-04T16:20:00Z',
        observation: 'Validation error',
      },
      {
        id: 6,
        name: 'MOTD-TG-0020000006',
        version: '1.7',
        user: { id: 4, name: 'Carlos Souza' },
        status: 1, // Approved
        date: '2025-07-03T11:45:00Z',
        observation: null,
      },
      {
        id: 7,
        name: 'MOTD-TG-0020000007',
        version: '1.6',
        user: { id: 5, name: 'Fernanda Lima' },
        status: 1, // Approved
        date: '2025-07-02T10:00:00Z',
        observation: null,
      },
      {
        id: 8,
        name: 'MOTD-TG-0020000008',
        version: '1.5',
        user: { id: 6, name: 'Pedro Henrique' },
        status: 2, // Rejected
        date: '2025-07-01T18:15:00Z',
        observation: 'Deprecated version',
      },
      {
        id: 9,
        name: 'MOTD-TG-0020000009',
        version: '1.4',
        user: { id: 7, name: 'Luciana Alves' },
        status: 1, // Approved
        date: '2025-06-30T08:40:00Z',
        observation: null,
      },
      {
        id: 10,
        name: 'MOTD-TG-0020000010',
        version: '1.3',
        user: { id: 8, name: 'Rafael Martins' },
        status: 2, // Rejected
        date: '2025-06-29T22:05:00Z',
        observation: 'Incomplete documentation',
      },
    ],
    links: {
      first: 'http://example.com/api/files-history?page=1',
      last: 'http://example.com/api/files-history?page=1',
      prev: null,
      next: null,
    },
    meta: {
      current_page: 1,
      from: 1,
      last_page: 1,
      links: [
        { url: null, label: '&laquo; Previous', active: false },
        { url: 'http://example.com/api/files-history?page=1', label: '1', active: true },
        { url: null, label: 'Next &raquo;', active: false },
      ],
      path: 'http://example.com/api/files-history',
      per_page: 10,
      to: 10,
      total: 10,
    },
  };
}

export async function lastActiveFirmware(): Promise<DefaultResponse<FirmwareProps>> {
  // const result = await api<FirmwareProps[]>(`${BASE_URL}`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });
  // return result;
  return {
    success: true,
    statusCode: 200,
    data: {
      id: 2,
      name: 'MOTD-TG-0020000002',
      version: '2.1',
      user: { id: 1, name: 'Maria de Souza' },
      status: 1, // Approved
      date: '2025-07-08T14:00:00Z',
      observation: 'Represents version 1.0',
    },
  };
}

export async function storeFirmware(payload: FormData): Promise<DefaultResponse<FirmwareProps>> {
  // const result = await api<FirmwareProps>(`${BASE_URL}/store`, {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     Accept: 'application/json',
  //   },
  //   body: JSON.stringify(payload),
  // });

  // return result;

  // Extrair dados do FormData para simulação
  const version = payload.get('version') as string;
  const observation = payload.get('observation') as string;
  const file = payload.get('file') as File;

  console.log('FormData recebido:', {
    version,
    observation,
    fileName: file?.name,
    fileSize: file?.size,
  });

  return {
    success: true,
    statusCode: 200,
    data: {
      id: 2,
      name: file?.name ?? '',
      version: version ?? '',
      user: null,
      status: 0,
      date: '',
      observation: observation ?? '',
    },
  };
}

export async function listFirmwareTest(
  params: DefaultFiltersProps = {},
): Promise<DefaultResponse<FirmwareProps[]>> {
  const query = BuildUrlParams({ ...params });
  // const result = await api<FirmwareProps[]>(`${BASE_URL}?query`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });
  // return result;
  console.log('filtros:', query);
  return {
    success: true,
    statusCode: 200,
    data: [
      {
        id: 2,
        name: 'MOTD-TG-0020000002',
        version: '2.1',
        user: { id: 1, name: 'Maria de Souza' },
        status: 0, // Approved
        date: '2025-07-08T14:00:00Z',
        observation: 'Represents version 1.0',
      },
    ],
    links: {
      first: 'http://example.com/api/files-history?page=1',
      last: 'http://example.com/api/files-history?page=1',
      prev: null,
      next: null,
    },
    meta: {
      current_page: 1,
      from: 1,
      last_page: 1,
      links: [
        { url: null, label: '&laquo; Previous', active: false },
        { url: 'http://example.com/api/files-history?page=1', label: '1', active: true },
        { url: null, label: 'Next &raquo;', active: false },
      ],
      path: 'http://example.com/api/files-history',
      per_page: 10,
      to: 10,
      total: 10,
    },
  };
}

export async function listFirmwareUpdate(
  params: DefaultFiltersProps = {},
): Promise<DefaultResponse<FirmwareProps[]>> {
  const query = BuildUrlParams({ ...params });
  // const result = await api<FirmwareProps[]>(`${BASE_URL}?query`, {
  //   method: 'GET',
  //   headers: {
  //     Accept: 'application/json',
  //   },
  // });
  // return result;
  console.log('filtros:', query);
  return {
    success: true,
    statusCode: 200,
    data: [
      {
        id: 2,
        name: 'MOTD-TG-0020000002',
        version: '2.1',
        user: { id: 1, name: 'Maria de Souza' },
        status: 0, // Approved
        date: '2025-07-08T14:00:00Z',
        observation: 'Represents version 1.0',
      },
    ],
    links: {
      first: 'http://example.com/api/files-history?page=1',
      last: 'http://example.com/api/files-history?page=1',
      prev: null,
      next: null,
    },
    meta: {
      current_page: 1,
      from: 1,
      last_page: 1,
      links: [
        { url: null, label: '&laquo; Previous', active: false },
        { url: 'http://example.com/api/files-history?page=1', label: '1', active: true },
        { url: null, label: 'Next &raquo;', active: false },
      ],
      path: 'http://example.com/api/files-history',
      per_page: 10,
      to: 10,
      total: 10,
    },
  };
}
