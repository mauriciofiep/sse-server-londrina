import { SelectFilter } from '~/components/SelectFilter';
import {
  OCCURRENCE_STATUS_OPTIONS as OCCURRENCE_STATUS_OPTIONS_BASE,
  OCCURRENCE_SUBTYPE_OPTIONS as OCCURRENCE_SUBTYPE_OPTIONS_BASE,
  OCCURRENCE_TYPE_OPTIONS as OCCURRENCE_TYPE_OPTIONS_BASE,
} from '~/constants/occurrence';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

// Tipos de ocorrências disponíveis
const OCCURRENCE_TYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '-1' },
  ...OCCURRENCE_TYPE_OPTIONS_BASE,
];

const OCCURRENCE_SUBTYPE_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '-1' },
  ...OCCURRENCE_SUBTYPE_OPTIONS_BASE,
];

// Status de ocorrências disponíveis
const OCCURRENCE_STATUS_OPTIONS: DefaultSelectOptions[] = [
  { label: 'Todos', value: '-1' },
  ...OCCURRENCE_STATUS_OPTIONS_BASE,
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
        defaultValue="-1"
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
        defaultValue="-1"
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
        defaultValue="-1"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
