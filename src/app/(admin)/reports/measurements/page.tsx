'use client';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { RiFileDownloadFill } from 'react-icons/ri';
import { getGroupsAction } from '~/app/actions/group';
import { listMeasurements } from '~/app/actions/measurements';
import { ActionButton } from '~/components/actions';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { Card } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { ComparisonCriterion } from '~/constants/measurements';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { MeasurementsFiltersProps, MeasurementsProps } from '~/interfaces/reports';
import { validateApiResponses } from '~/misc/api-error-handler';
import { apiFormatDate } from '~/misc/api-format-date';
import { buildSelectOptions } from '~/misc/build-select-options';
import { BuildUrlParams } from '~/misc/build-url-params';
import { downloadFile } from '~/misc/download-file';
import Filters from './components/filters';

const MeasurementsPage = () => {
  const [filters, setFilters] = useState<MeasurementsFiltersProps>({
    date_start: '',
    date_end: '',
    public_lighting_point_type: '',
    measurement_type: '',
    comparison_criteria: '',
    value: '',
    value_max: '',
    region: '',
    group_id: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    page: 1,
    per_page: config.pagination.perPage,
  });
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [measurements, setMeasurements] = useState<MeasurementsProps[]>([]);
  const [groupOptions, setGroupOptions] = useState<DefaultSelectOptions[]>([]);

  const [isPending, startTransition] = useTransition();
  const { showError } = useMessageDialog();

  const columns: Column<MeasurementsProps>[] = useMemo(
    () => [
      {
        key: 'measurement_type',
        header: 'Grandeza',
        render: (item) => item.measurement_type,
      },
      {
        key: 'date_time_registration',
        header: 'Data e horário',
        render: (item) => <span>{apiFormatDate({ date: item.date_time_registration })}</span>,
      },
      {
        key: 'measurement_value',
        header: 'valor',
        render: (item) => (
          <span>
            {item.measurement_value} <small>{item.measurement_unit}</small>
          </span>
        ),
      },
      {
        key: 'remote_management_module_mac',
        header: 'Módulo de Telegestão',
        render: (item) => <span>{item.remote_management_module_mac}</span>,
      },
      {
        key: 'public_lighting_point_tag',
        header: 'Ponto IP',
        render: (item) => <span>{item.public_lighting_point_tag}</span>,
      },
      {
        key: 'region_name',
        header: 'Região',
        render: (item) => <span>{item.region_name}</span>,
      },
      {
        key: 'group_name',
        header: 'Grupo',
        render: (item) => <span>{item.group_name}</span>,
      },
    ],
    [],
  );

  useEffect(() => {
    startTransition(async () => {
      try {
        // Valida se os campos obrigatórios estão preenchidos quando há critério de comparação
        const hasCriteria = filters.comparison_criteria && filters.comparison_criteria !== '0';
        const isBetween = filters.comparison_criteria === ComparisonCriterion.between;

        // Se tem critério mas não tem valor, ou se é "between" e não tem valor_max, não faz a requisição
        if (hasCriteria && !filters.value) {
          return;
        }
        if (isBetween && !filters.value_max) {
          return;
        }

        const [measurementResponse, group] = await Promise.all([
          listMeasurements(filters),
          getGroupsAction(),
        ]);

        validateApiResponses([measurementResponse, group]);

        setMeta(measurementResponse.meta ?? null);
        setLinks(measurementResponse.links ?? null);
        setMeasurements(measurementResponse.data ?? []);
        setGroupOptions(
          buildSelectOptions({
            items: group.data ?? [],
            valueKey: 'id',
            labelKey: 'name',
            defaultValue: '0',
            defaultLabel: 'Todos',
            childrenKey: 'sub_groups',
          }),
        );
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar medições.']);
        return;
      }
    });
  }, [filters, showError]);

  // Função para download de Excel
  const handleDownload = async () => {
    const queryString = BuildUrlParams({ ...filters });
    const endpoint = `/measurement-oscillations/export${queryString ? `?${queryString}` : ''}`;

    await downloadFile(endpoint, {
      type: 'xlsx',
      filename: 'Relatório de medições de tensão e corrente.xlsx',
      onError: (error) => {
        showError('Erro', [`Falha no download: ${error.message}`]);
      },
    });
  };

  return (
    <PageLayout routeKey={ROUTES.REPORTS_MEASUREMENTS} title="Medições de tensão e corrente">
      <Card className="component-card">
        <Filters filters={filters} setFilters={setFilters} groupOptions={groupOptions} />

        <DataTable<MeasurementsProps>
          columns={columns}
          data={measurements}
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
        <div className="pt-5 mt-5">
          <ActionButton
            label="Exportar dados"
            onClick={handleDownload}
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
