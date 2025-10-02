import { FaArrowsAltH } from 'react-icons/fa';
import { BadgeCase } from '~/components/badge';
import { DataTable } from '~/components/DataTable';
import {
  CONSUMPTION_STATUS_BADGE_CASES,
  MODULE_STATUS_BADGE_CASES,
} from '~/constants/power-consumption';
import { apiFormatDate } from '~/misc/api-format-date';
import { ConsumptionFormFilters, IMonthlyConsumption, ModuleInfo } from '../../interfaces';
import ConsumptionFilters from '../filters';

interface MonthlyConsumptionProps {
  data: ModuleInfo[];
  formFilters: ConsumptionFormFilters;
  setFormFilters: React.Dispatch<React.SetStateAction<ConsumptionFormFilters>>;
  handleFilter: () => void;
  loading: boolean;
}

const MonthlyConsumption = ({
  data,
  formFilters,
  setFormFilters,
  handleFilter,
  loading,
}: MonthlyConsumptionProps) => {
  return (
    <>
      {/* Seção de Dados Recebidos */}
      <h3 className="text-base font-semibold border-b py-1 my-3">Consumo</h3>

      {/* Filtros */}
      <ConsumptionFilters
        formFilters={formFilters}
        onFiltersChange={setFormFilters}
        onFilter={handleFilter}
      />

      {/* Tabelas por Módulo */}
      <div className="grid grid-cols-2 gap-4">
        {data.map((module, index) => (
          <div key={module.mac} className="border rounded-lg p-4 w-full">
            <h4 className="text-sm font-semibold mb-3">
              Módulo {index + 1} - MAC: {module.mac}
            </h4>
            <div className="flex items-center gap-2 mt-1 mb-1">
              <BadgeCase value={module.status} cases={MODULE_STATUS_BADGE_CASES} />
              <div className="flex items-center gap-1 text-xs text-gray-600 mb-0.5">
                <span>
                  {apiFormatDate({ date: module.link_period.start_date, format: 'dd/MM/yyyy' })}
                </span>
                <FaArrowsAltH />
                <span>
                  {module.link_period.end_date
                    ? apiFormatDate({ date: module.link_period.end_date, format: 'dd/MM/yyyy' })
                    : 'Atual'}
                </span>
              </div>
            </div>
            <div className="h-[300px] overflow-y-auto">
              <DataTable<IMonthlyConsumption>
                columns={[
                  {
                    key: 'period',
                    header: 'Período',
                    render: (item) => `${item.period}`,
                  },
                  {
                    key: 'consumption_kwh',
                    header: 'Consumo',
                    className: 'text-center',
                    render: (item) => <div className="text-center">{item.consumption_kwh} kWh</div>,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    className: 'text-center',
                    render: (item) => (
                      <div className="text-center">
                        <BadgeCase value={item.status} cases={CONSUMPTION_STATUS_BADGE_CASES} />
                      </div>
                    ),
                  },
                ]}
                data={module.monthly_consumption}
                loading={loading}
                noDataMessage="Nenhum dado de consumo encontrado para este módulo."
                maxHeight="100%"
              />
            </div>
          </div>
        ))}

        {data.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">Nenhum módulo encontrado.</div>
        )}
      </div>
    </>
  );
};

export default MonthlyConsumption;
