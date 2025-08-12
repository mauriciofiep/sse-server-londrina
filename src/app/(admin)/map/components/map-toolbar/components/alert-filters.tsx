import { SelectFilter } from '~/components/SelectFilter';
import { ALERT_TYPE_OPTIONS } from '~/constants/alert';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

export const AlertFilters = ({ filters, setFilters }: FilterComponentProps) => {
  const ALERT_STATUS_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os alertas', value: '0' },
    ...ALERT_TYPE_OPTIONS,
  ];

  return (
    <ContainerFilter title="Filtros de alertas">
      <SelectFilter
        label="Tipo de alertas"
        value={filters?.alert_type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, alert_type: val }));
        }}
        options={ALERT_STATUS_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
