import { CardFilters } from '~/components/layout/card-filters';
import { SelectFilter } from '~/components/SelectFilter';
import { Input } from '~/components/ui';
import {
  COMPARISON_CRITERION_OPTIONS,
  ComparisonCriterion,
  MEASUREMENT_TYPE_OPTIONS,
} from '~/constants/measurements';
import { POINT_TYPE_OPTIONS, REGION_OPTIONS } from '~/constants/point';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { MeasurementsFiltersProps } from '~/interfaces/reports';

interface FiltersProps {
  filters: MeasurementsFiltersProps;
  groupOptions: DefaultSelectOptions[];
  setFilters: React.Dispatch<React.SetStateAction<MeasurementsFiltersProps>>;
}
const Filters = ({ filters, setFilters, groupOptions }: FiltersProps) => {
  const showValueFields = filters?.comparison_criteria && filters.comparison_criteria !== '0';
  const isBetweenCriterion = filters?.comparison_criteria === ComparisonCriterion.between;

  return (
    <CardFilters breakpoint="md">
      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          id="region"
          label="Região"
          value={String(filters?.region)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              region: val,
              page: 1,
            }));
          }}
          options={[{ label: 'Todos', value: '0' }, ...REGION_OPTIONS]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          id="group"
          label="Grupo"
          value={String(filters?.group_id)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              group_id: val,
              page: 1,
            }));
          }}
          options={groupOptions}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          id="point_type"
          label="Tipo de Pointo IP"
          value={String(filters?.public_lighting_point_type)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              public_lighting_point_type: val,
              page: 1,
            }));
          }}
          options={[{ label: 'Todos', value: '0' }, ...POINT_TYPE_OPTIONS]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[320px] md:flex-1">
        <div>Período</div>
        <div className="flex items-center gap-2 pt-[2px]">
          <Input
            name="date_start"
            type="date"
            className="flex-1"
            value={filters?.date_start || ''}
            onChange={(e) => {
              setFilters((prev) => ({
                ...prev,
                date_start: e.target.value,
                page: 1,
              }));
            }}
          />
          <span className="text-sm text-gray-500">até</span>
          <Input
            name="date_end"
            type="date"
            className="flex-1"
            value={filters?.date_end || ''}
            onChange={(e) => {
              setFilters((prev) => ({
                ...prev,
                date_end: e.target.value,
                page: 1,
              }));
            }}
          />
        </div>
      </div>

      <div className="w-full md:w-auto md:min-w-[200px] md:flex-1">
        <SelectFilter
          id="measurement_type"
          label="Grandeza"
          value={String(filters?.measurement_type)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              measurement_type: val,
              page: 1,
            }));
          }}
          options={[{ label: 'Todos', value: '0' }, ...MEASUREMENT_TYPE_OPTIONS]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-full md:w-auto md:min-w-[220px] md:flex-1">
        <SelectFilter
          id="comparison_criteria"
          label="Critério de Comparação"
          value={String(filters?.comparison_criteria)}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              comparison_criteria: val,
              value: '',
              value_max: '',
              page: 1,
            }));
          }}
          options={[{ label: 'Todos', value: '0' }, ...COMPARISON_CRITERION_OPTIONS]}
          defaultValue="0"
          responsive
        />
      </div>

      {showValueFields && (
        <div className="w-full md:w-auto md:min-w-[280px] md:flex-1">
          <div>Valor</div>
          {isBetweenCriterion ? (
            <div className="flex items-center gap-2 pt-[2px]">
              <Input
                name="value"
                type="number"
                className="flex-1"
                placeholder="Mín"
                value={filters?.value || ''}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    value: e.target.value,
                    page: 1,
                  }));
                }}
              />
              <span className="text-sm text-gray-500">até</span>
              <Input
                name="value_max"
                type="number"
                className="flex-1"
                placeholder="Máx"
                value={filters?.value_max || ''}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    value_max: e.target.value,
                    page: 1,
                  }));
                }}
              />
            </div>
          ) : (
            <div className="pt-[2px]">
              <Input
                name="value"
                type="number"
                className="w-full"
                placeholder="Valor"
                value={filters?.value || ''}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    value: e.target.value,
                    value_max: '',
                    page: 1,
                  }));
                }}
              />
            </div>
          )}
        </div>
      )}
    </CardFilters>
  );
};

export default Filters;
