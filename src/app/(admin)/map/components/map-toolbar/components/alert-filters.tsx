import React from 'react';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { ContainerFilter } from '../../container-filter';
import { FilterComponentProps } from '~/interfaces/map';
import { SelectFilter } from '~/components/SelectFilter';

export const AlertFilters = ({ filters, setFilters }: FilterComponentProps) => {
  const ALERT_STATUS_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos', value: '0' },
    { label: 'Não verificado', value: '1' },
    { label: 'Furto constatado e mitigado', value: '2' },
    { label: 'Furto constatado e não mitigado', value: '3' },
    { label: 'Falso positivo', value: '4' },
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
