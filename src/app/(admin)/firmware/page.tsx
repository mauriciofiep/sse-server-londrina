'use client';

import { CircleCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActionButton } from '~/components/actions';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { Card } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { FIRMWARE_BADGE_CASES } from '~/constants/firmware';
import { DefaultFiltersProps } from '~/interfaces/default-filters-props';
import { FirmwareProps } from '~/interfaces/firmware';
import { apiFormatDate } from '~/misc/api-format-date';

const FirmwarePage = () => {
  const [filters, setFilters] = useState<DefaultFiltersProps>({
    page: 1,
    per_page: config.pagination.perPage,
  });
  const response = {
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

  const columns: Column<FirmwareProps>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Nome do arquivo',
        render: (item) => <span>{item.name}</span>,
      },
      {
        key: 'version',
        header: 'Versão',
        render: (item) => <span>{item.version}</span>,
      },
      {
        key: 'user',
        header: 'Usuário avaliador',
        render: (item) => <span>{item?.user?.name ?? '--'}</span>,
      },
      {
        key: 'status',
        header: 'Situação',
        render: (item) => (
          <div className="flex items-center justify-center">
            <BadgeCase value={item.status} cases={FIRMWARE_BADGE_CASES} nowrap />
          </div>
        ),
      },
      {
        key: 'date',
        header: 'Data da avaliação',
        render: (item) => <span>{apiFormatDate({ date: item.date ?? '' })}</span>,
      },
      {
        key: 'observation',
        header: 'Observação',
        render: (item) => <span>{item.observation ?? '--'}</span>,
      },
      {
        key: 'operation ',
        header: 'Oerações',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <ActionButton
                permission="approve_reprove_firmware"
                icon={<CircleCheck />}
                className="p-0"
                variant="actionLink"
                onClick={() => console.log('View details for', item.id)}
              />
            </div>
          </div>
        ),
      },
    ],
    [],
  );
  return (
    <PageLayout routeKey={ROUTES.FIRMWARE} title="Listagem de arquivos de Firmware">
      <Card className="component-card">
        {/* <Filters filters={filters} setFilters={setFilters} /> */}

        <DataTable<FirmwareProps>
          columns={columns}
          data={response.data}
          // loading={isPending}
          noDataMessage="Nenhum registro encontrado."
        />

        {response.meta && response.links && (
          <div className="mt-4">
            <Pagination
              meta={response.meta}
              links={response.links}
              perPage={filters.per_page!}
              onPageChange={(p) =>
                setFilters((prev) => ({
                  ...prev,
                  page: p,
                }))
              }
              onPerPageChange={(pp) => {
                setFilters((prev) => ({
                  ...prev,
                  per_page: pp,
                  page: 1,
                }));
              }}
            />
          </div>
        )}
      </Card>
    </PageLayout>
  );
};

export default FirmwarePage;
