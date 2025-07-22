import React from 'react';
import { SelectFilter } from '~/components/SelectFilter';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

// Tipos de anomalias disponíveis
const ANOMALY_TYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos as', value: '0' },
  { label: 'Falta de energia elétrica', value: '1' },
  { label: 'Fenômeno natural', value: '2' },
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
