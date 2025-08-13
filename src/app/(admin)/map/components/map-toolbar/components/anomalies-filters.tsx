import { SelectFilter } from '~/components/SelectFilter';
import { ANOMALY_TYPE_OPTIONS as ANOMALY_TYPE_OPTIONS_BASE } from '~/constants/anomaly';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

// Tipos de anomalias disponíveis
const ANOMALY_TYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todas as anormalidades', value: '0' },
  ...ANOMALY_TYPE_OPTIONS_BASE,
];

export const AnomaliesFilters = ({ filters, setFilters }: FilterComponentProps) => {
  return (
    <ContainerFilter title="Filtros de anormalidade">
      <SelectFilter
        label="Tipo de Anormalidade"
        value={filters?.anomaly_type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, anomaly_type: val }));
        }}
        options={ANOMALY_TYPE_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
