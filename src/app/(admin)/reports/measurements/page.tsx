'use client';
import { useMemo, useState } from 'react';
import { RiFileDownloadFill } from 'react-icons/ri';
import { ActionButton } from '~/components/actions';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { Card } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { MeasurementsFiltersProps, MeasurementsProps } from '~/interfaces/reports';
import Filters from './components/filters';

const MeasurementsPage = () => {
  const [filters, setFilters] = useState<MeasurementsFiltersProps>({
    region: '',
    page: 1,
    per_page: config.pagination.perPage,
  });

  const links = {
    first: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/parameter-pendings?page=1',
    last: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/parameter-pendings?page=1',
    prev: null,
    next: null,
  };

  const meta = {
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
        url: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/parameter-pendings?page=1',
        label: '1',
        active: true,
      },
      {
        url: null,
        label: 'Próximo &raquo;',
        active: false,
      },
    ],
    path: 'http://1142-review-develop-3zknud.k8s.senailondrina.com/api/parameter-pendings',
    per_page: 2000,
    to: 5,
    total: 5,
  };
  const measurements = [
    {
      id: 1,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:35:17',
      value: '38.741 A',
      module: '56897',
      point: '56897',
      region: 'Leste',
      group: 'GP ZL 01',
    },
    {
      id: 2,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:36:17',
      value: '220.5 V',
      module: '56898',
      point: '56898',
      region: 'Leste',
      group: 'GP ZL 01',
    },
    {
      id: 3,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:37:17',
      value: '39.102 A',
      module: '56899',
      point: '56899',
      region: 'Oeste',
      group: 'GP OE 01',
    },
    {
      id: 4,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:38:17',
      value: '219.8 V',
      module: '56900',
      point: '56900',
      region: 'Oeste',
      group: 'GP OE 01',
    },
    {
      id: 5,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:39:17',
      value: '37.854 A',
      module: '56901',
      point: '56901',
      region: 'Norte',
      group: 'GP NO 01',
    },
    {
      id: 6,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:40:17',
      value: '221.3 V',
      module: '56902',
      point: '56902',
      region: 'Norte',
      group: 'GP NO 01',
    },
    {
      id: 7,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:41:17',
      value: '36.729 A',
      module: '56903',
      point: '56903',
      region: 'Sul',
      group: 'GP SU 01',
    },
    {
      id: 8,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:42:17',
      value: '222.1 V',
      module: '56904',
      point: '56904',
      region: 'Sul',
      group: 'GP SU 01',
    },
    {
      id: 9,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:43:17',
      value: '38.002 A',
      module: '56905',
      point: '56905',
      region: 'Leste',
      group: 'GP ZL 02',
    },
    {
      id: 10,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:44:17',
      value: '220.0 V',
      module: '56906',
      point: '56906',
      region: 'Leste',
      group: 'GP ZL 02',
    },
    {
      id: 11,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:45:17',
      value: '37.652 A',
      module: '56907',
      point: '56907',
      region: 'Oeste',
      group: 'GP OE 02',
    },
    {
      id: 12,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:46:17',
      value: '219.9 V',
      module: '56908',
      point: '56908',
      region: 'Oeste',
      group: 'GP OE 02',
    },
    {
      id: 13,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:47:17',
      value: '38.500 A',
      module: '56909',
      point: '56909',
      region: 'Norte',
      group: 'GP NO 02',
    },
    {
      id: 14,
      grandeur: 'Tensão',
      date: '24/07/2025 - 10:48:17',
      value: '221.0 V',
      module: '56910',
      point: '56910',
      region: 'Norte',
      group: 'GP NO 02',
    },
    {
      id: 15,
      grandeur: 'Corrente',
      date: '24/07/2025 - 10:49:17',
      value: '37.998 A',
      module: '56911',
      point: '56911',
      region: 'Sul',
      group: 'GP SU 02',
    },
  ];
  const columns: Column<MeasurementsProps>[] = useMemo(
    () => [
      {
        key: 'grandeur',
        header: 'Grandeza',
        render: (item) => <span>{item.grandeur}</span>,
      },
      {
        key: 'date',
        header: 'Data e horário',
        render: (item) => <span>{item.date}</span>,
      },
      {
        key: 'value',
        header: 'valor',
        render: (item) => <span>{item.value}</span>,
      },
      {
        key: 'module',
        header: 'Módulo de Telegestão',
        render: (item) => <span>{item.module}</span>,
      },
      {
        key: 'point',
        header: 'Ponto IP',
        render: (item) => <span>{item.point}</span>,
      },
      {
        key: 'region',
        header: 'Região',
        render: (item) => <span>{item.region}</span>,
      },
      {
        key: 'group',
        header: 'Grupo',
        render: (item) => <span>{item.group}</span>,
      },
    ],
    [],
  );
  return (
    <PageLayout routeKey={ROUTES.REPORTS_MEASUREMENTS} title="Medições de tensão e corrente">
      <Card className="component-card">
        <Filters filters={filters} setFilters={setFilters} />

        <DataTable<MeasurementsProps>
          columns={columns}
          data={measurements}
          // loading={isPending}
          noDataMessage="Nenhum registro encontrado."
        />

        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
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
        <div className="pt-5 mt-5">
          <ActionButton
            label="Exportar dados"
            onClick={() => alert('exportando arquivo')}
            variant="default"
            icon={<RiFileDownloadFill />}
            permission="list_measurements"
          />
        </div>
      </Card>
    </PageLayout>
  );
};

export default MeasurementsPage;
