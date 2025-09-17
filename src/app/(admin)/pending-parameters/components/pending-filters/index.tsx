import { CardFilters } from '~/components/layout/card-filters';
import { SelectFilter } from '~/components/SelectFilter';
import { Input, Label } from '~/components/ui';
import {
  PENDING_PARAMETER_ORIGIN_OPTIONS,
  PENDING_PARAMETER_STATUS_OPTIONS,
} from '~/constants/pending-parameters';
import { PendingParametersFiltersProps } from '~/interfaces/pending-parameters';

interface PendingPFiltersProps {
  filters: PendingParametersFiltersProps;
  setFilters: React.Dispatch<React.SetStateAction<PendingParametersFiltersProps>>;
}

const PendingFilters = ({ filters, setFilters }: PendingPFiltersProps) => {
  return (
    <CardFilters breakpoint="md">
      <div className="flex-1 md:min-w-[180px]">
        <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="module">
          Pesquisar Endereço
        </Label>
        <Input
          id="module"
          placeholder="Buscar por endereço"
          value={filters?.module}
          onChange={(e) => {
            setFilters((prev) => ({
              ...prev,
              module: e.target.value,
              page: 1,
            }));
          }}
        />
      </div>

      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Origem"
          value={String(filters?.origin)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              origin: val,
              page: 1,
            }));
          }}
          options={PENDING_PARAMETER_ORIGIN_OPTIONS}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Status"
          value={String(filters?.status)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              status: val,
              page: 1,
            }));
          }}
          options={PENDING_PARAMETER_STATUS_OPTIONS}
          defaultValue="0"
          responsive
        />
      </div>
      <div className="flex-1 w-[150px]">
        <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
          Data Inicial
        </Label>
        <Input
          id="startDate"
          placeholder="Data Inicial"
          type="date"
          value={filters?.start_date}
          onChange={(e) => {
            const date = e.target.value;
            setFilters((prev) => ({
              ...prev,
              start_date: date,
              page: 1,
            }));
          }}
          className="w-[150px]"
        />
      </div>

      <div className="flex-1 w-[150px]">
        <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
          Data Final
        </Label>
        <Input
          id="endDate"
          placeholder="Data Final"
          type="date"
          value={filters?.end_date}
          onChange={(e) => {
            const date = e.target.value;
            setFilters((prev) => ({
              ...prev,
              end_date: date,
              page: 1,
            }));
          }}
          className="w-[150px]"
        />
      </div>
    </CardFilters>
  );
};

export default PendingFilters;
