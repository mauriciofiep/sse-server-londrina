import { CardFilters } from '~/components/layout/card-filters';
import { SelectFilter } from '~/components/SelectFilter';
import { Input } from '~/components/ui';
import { MeasurementsFiltersProps } from '~/interfaces/reports';

interface FiltersProps {
  filters: MeasurementsFiltersProps;
  setFilters: React.Dispatch<React.SetStateAction<MeasurementsFiltersProps>>;
}
const Filters = ({ filters, setFilters }: FiltersProps) => {
  return (
    <CardFilters breakpoint="md">
      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          label="Região"
          value={String(filters?.region)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              region: val,
              page: 1,
            }));
          }}
          options={[]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          label="Grupo"
          value={String(filters?.group)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              group: val,
              page: 1,
            }));
          }}
          options={[]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          label="Tipo de Pointo IP"
          value={String(filters?.pointType)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              pointType: val,
              page: 1,
            }));
          }}
          options={[]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[320px] md:flex-1">
        <div>Período</div>
        <div className="flex items-center gap-2 pt-[2px]">
          <Input name="startDate" type="date" className="flex-1" />
          <span className="text-sm text-gray-500">até</span>
          <Input name="endDate" type="date" className="flex-1" />
        </div>
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          label="Grandeza"
          value={String(filters?.grandeur)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              grandeur: val,
              page: 1,
            }));
          }}
          options={[]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[220px] md:flex-1">
        <SelectFilter
          label="Critério de Comparação"
          value={String(filters?.criterion)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              criterion: val,
              page: 1,
            }));
          }}
          options={[]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[280px] md:flex-1">
        <div>Valor</div>
        <div className="flex items-center gap-2 pt-[2px]">
          <Input name="minValue" className="flex-1" placeholder="Mín" />
          <span className="text-sm text-gray-500">até</span>
          <Input name="maxValue" className="flex-1" placeholder="Máx" />
        </div>
      </div>
    </CardFilters>
  );
};

export default Filters;
