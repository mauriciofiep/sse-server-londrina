'use client';

import { Search, Wrench } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { listFirmwareTest } from '~/app/actions/firmware';
import { ActionButton, LinkButton } from '~/components/actions';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { Card } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { FIRMWARE_PROCESS_STATUS_BADGE_CASES } from '~/constants/firmware';
import { DefaultFiltersProps } from '~/interfaces/default-filters-props';
import { FirmwareProps } from '~/interfaces/firmware';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { validateApiResponses } from '~/misc/api-error-handler';
import { apiFormatDate } from '~/misc/api-format-date';

const FirmwareTestPage = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [filters, setFilters] = useState<DefaultFiltersProps>({
    page: 1,
    per_page: config.pagination.perPage,
  });
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [firmware, setFirmware] = useState<FirmwareProps[]>([]);

  const columns: Column<FirmwareProps>[] = useMemo(
    () => [
      {
        key: 'date',
        header: 'Processo',
        render: (item) => apiFormatDate({ date: item.date }),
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
            <BadgeCase value={item.status} cases={FIRMWARE_PROCESS_STATUS_BADGE_CASES} nowrap />
          </div>
        ),
      },

      {
        key: 'operation ',
        header: 'Oerações',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <ActionButton
                permission="approve_reprove_firmware"
                icon={<Search />}
                className="p-0"
                variant="actionLink"
                onClick={() => router.push(ROUTES.FIRMWARE_TEST_SHOW(item.id))}
              />
            </div>
          </div>
        ),
      },
    ],
    [router],
  );

  useEffect(() => {
    startTransition(async () => {
      try {
        const [responseFirmware] = await Promise.all([listFirmwareTest(filters)]);

        validateApiResponses([responseFirmware]);
        setMeta(responseFirmware.meta);
        setLinks(responseFirmware.links);
        setFirmware(responseFirmware.data ?? []);
      } catch (error) {
        console.error(error);
      }
    });
  }, [filters]);

  return (
    <PageLayout
      routeKey={ROUTES.FIRMWARE_TEST}
      title="Listagem de testes de atualização de Firmware"
      buttons={
        <LinkButton
          label="Atualizar Firmware"
          href={ROUTES.FIRMWARE_TEST_NEW}
          permission="execute_firmware_test"
          icon={<Wrench />}
        />
      }
    >
      <Card className="component-card">
        <DataTable<FirmwareProps>
          columns={columns}
          data={firmware}
          loading={isPending}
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
      </Card>
    </PageLayout>
  );
};

export default FirmwareTestPage;
