import React from 'react';
import { SelectFilter } from '~/components/SelectFilter';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

// Tipos de ocorrências disponíveis
const OCCURRENCE_TYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '0' },
  { label: 'Diurno', value: 'D' },
  { label: 'Noturno', value: 'N' },
  { label: 'Módulo sem comunicação', value: 'T' },
  { label: 'Gateway sem comunicação', value: 'G' },
];

// Status de ocorrências disponíveis
const OCCURRENCE_STATUS_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '0' },
  { label: 'Não verificado', value: '1' },
  { label: 'Furto constatado e mitigado', value: '2' },
  { label: 'Furto constatado e não mitigado', value: '3' },
  { label: 'Falso positivo', value: '4' },
];

const OCCURRENCE_SUBTYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '0' },
  { label: 'Ligada', value: 'L' },
  { label: 'Desligada', value: 'D' },
  { label: 'Parcialmente ligada', value: 'P' },
  { label: 'Possível curto', value: 'C' },
];

export const OccurrenceFilters = ({ filters, setFilters }: FilterComponentProps) => {
  return (
    <ContainerFilter title="Filtros de ocorrência">
      <SelectFilter
        label="Tipo de Ocorrência"
        value={filters?.occurrence_type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, occurrence_type: val }));
        }}
        options={OCCURRENCE_TYPE_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Subtipo"
        value={filters?.occurrence_subtype ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, occurrence_subtype: val }));
        }}
        options={OCCURRENCE_SUBTYPE_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Status da Ocorrência"
        value={filters?.occurrence_status ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, occurrence_status: val }));
        }}
        options={OCCURRENCE_STATUS_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
