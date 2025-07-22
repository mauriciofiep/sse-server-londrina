import React from 'react';
import {
  basePointTypeOptions,
  baseRegionOptions,
} from '~/app/(admin)/public-lighting-points/helpers/select-options';
import { SelectFilter } from '~/components/SelectFilter';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { FilterComponentProps } from '~/interfaces/map';
import { ContainerFilter } from '../../container-filter';

export const PointFilters = ({ filters, setFilters }: FilterComponentProps) => {
  const POINT_TYPE_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os tipos', value: '0' },
    ...basePointTypeOptions,
  ];

  const REGION_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todas as regiões', value: '0' },
    ...baseRegionOptions,
  ];

  const POINT_COMMUNICATION_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos', value: '0' },
    { label: 'Com Telegestão', value: 'WITH_RM' },
    { label: 'Sem Telegestão', value: 'WITHOUT_RM' },
    { label: 'Com Gateway', value: 'WITH_GW' },
  ];

  // Recuperar do banco
  const LUMINAIRE_MODEL_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os modelos', value: '0' },
    { label: 'Modelo 1', value: '1' },
    { label: 'Modelo 2', value: '2' },
    { label: 'Modelo 3', value: '3' },
  ];

  // recuperar do banco
  const GROUP_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os grupos', value: '0' },
    { label: 'Grupo 1', value: '1' },
    { label: 'Grupo 2', value: '2' },
    { label: 'Grupo 3', value: '3' },
  ];
  return (
    <ContainerFilter title="Filtros Ponto IP">
      <SelectFilter
        label="Tipo de comunicação"
        value={filters?.point_communication ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, point_communication: val }));
        }}
        options={POINT_COMMUNICATION_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Tipo de ponto"
        value={filters?.point_type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, point_type: val }));
        }}
        options={POINT_TYPE_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Região"
        value={filters?.point_region ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, point_region: val }));
        }}
        options={REGION_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Modelo de luminaria"
        value={filters?.luminaire_model ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, luminaire_model: val }));
        }}
        options={LUMINAIRE_MODEL_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />

      <SelectFilter
        label="Grupos"
        value={filters?.group ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({ ...prev, group: val }));
        }}
        options={GROUP_OPTIONS}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
