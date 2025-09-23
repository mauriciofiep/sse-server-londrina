import { DataTable } from '~/components/DataTable';
import { Pagination } from '~/components/Pagination';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PointTelemetryReceivedData,
  PointTelemetryReceivedFilters,
} from '~/interfaces/public-lighting-point';
import { apiFormatDate } from '~/misc/api-format-date';
import { FormFilters } from '../../interfaces';
import TelemetryFilters from '../filters';

interface TelemetriesDataReceivedProps {
  data: PointTelemetryReceivedData[];
  formFilters: FormFilters;
  availableMacs: string[];
  setFormFilters: React.Dispatch<React.SetStateAction<FormFilters>>;
  handleFilter: () => void;
  loading: boolean;
  meta: PaginationMeta | null;
  links: PaginationLinks | null;
  appliedFilters: PointTelemetryReceivedFilters;
  setAppliedFilters: React.Dispatch<React.SetStateAction<PointTelemetryReceivedFilters>>;
}

const TelemetriesDataReceived: React.FC<TelemetriesDataReceivedProps> = ({
  data,
  formFilters,
  availableMacs,
  setFormFilters,
  handleFilter,
  loading,
  meta,
  links,
  appliedFilters,
  setAppliedFilters,
}) => {
  return (
    <>
      {/* Seção de Dados Recebidos */}
      <h3 className="text-base font-semibold border-b py-1 my-3">Dados Recebidos</h3>

      {/* Filtros */}
      <TelemetryFilters
        formFilters={formFilters}
        availableMacs={availableMacs}
        onFiltersChange={setFormFilters}
        onFilter={handleFilter}
      />

      {/* Tabela de Dados */}
      <div className="h-[300px] overflow-y-auto">
        <DataTable<PointTelemetryReceivedData>
          columns={[
            {
              key: 'mac',
              header: 'Equipamento',
              render: (item) => `Módulo IP - ${item.mac}`,
            },
            {
              key: 'datetime',
              header: 'Data e Hora do Registro',
              render: (item) => apiFormatDate({ date: item.datetime }),
            },
            {
              key: 'data',
              header: 'Dados',
              render: (item) => (
                <div className="space-y-1 text-sm">
                  <div>{item.state ? 'Luminária acesa' : 'Luminária apagada'}</div>
                  {item.voltage && (
                    <div>
                      <strong>Tensão:</strong> {item.voltage}V
                    </div>
                  )}
                  {item.current && (
                    <div>
                      <strong>Corrente:</strong> {item.current}mA
                    </div>
                  )}
                </div>
              ),
            },
          ]}
          data={data}
          loading={loading}
          noDataMessage="Nenhum dado de telemetria encontrado."
          maxHeight="100%"
        />
      </div>
      {meta && links && (
        <div className="mt-4">
          <Pagination
            meta={meta}
            links={links}
            perPage={appliedFilters.per_page!}
            onPageChange={(p) =>
              setAppliedFilters((prev) => ({
                ...prev,
                page: p,
              }))
            }
            onPerPageChange={(pp) => {
              setAppliedFilters((prev) => ({
                ...prev,
                per_page: pp,
                page: 1,
              }));
            }}
          />
        </div>
      )}
    </>
  );
};

export default TelemetriesDataReceived;
