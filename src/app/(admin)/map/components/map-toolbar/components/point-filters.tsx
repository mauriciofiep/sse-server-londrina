import { startTransition, useEffect, useState } from 'react';
import {
  basePointTypeOptions,
  baseRegionOptions,
} from '~/app/(admin)/public-lighting-points/helpers/select-options';
import { getGroupsAction } from '~/app/actions/group';
import { listAction as listLuminairesAction } from '~/app/actions/luminaires';
import { SelectFilter } from '~/components/SelectFilter';
import { COMMUNICATION_TYPE_BASE_OPTIONS } from '~/constants/map';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { Group } from '~/interfaces/group';
import { Luminaire } from '~/interfaces/luminaires';
import { FilterComponentProps } from '~/interfaces/map';
import { buildSelectOptions } from '~/misc/build-select-options';
import { fetchAllPaginated } from '~/misc/fetch-all-paginated';
import { ContainerFilter } from '../../container-filter';

export const PointFilters = ({ filters, setFilters }: FilterComponentProps) => {
  const [luminaireModels, setLuminaireModels] = useState<DefaultSelectOptions[]>([
    { label: 'Todos os modelos', value: '0' },
  ]);
  const [groups, setGroups] = useState<DefaultSelectOptions[]>([
    { label: 'Todos os grupos', value: '0' },
  ]);

  const POINT_TYPE_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os tipos', value: '0' },
    ...basePointTypeOptions,
  ];

  const REGION_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todas as regiões', value: '0' },
    ...baseRegionOptions,
  ];

  const POINT_COMMUNICATION_OPTIONS: DefaultSelectOptions[] = [
    { label: 'Todos os tipos', value: '0' },
    ...COMMUNICATION_TYPE_BASE_OPTIONS,
  ];

  useEffect(() => {
    startTransition(async () => {
      try {
        const [groupRes, luminaires] = await Promise.all([
          fetchAllPaginated(getGroupsAction),
          fetchAllPaginated(listLuminairesAction, {
            initialParams: { status: 1 },
          }),
        ]);

        setGroups(
          buildSelectOptions<Group>({
            items: groupRes ?? [],
            valueKey: 'id',
            labelKey: 'name',
            defaultValue: '0',
            defaultLabel: 'Todos os grupos',
            childrenKey: 'sub_groups',
            showHierarchy: true,
          }),
        );
        setLuminaireModels(
          buildSelectOptions<Luminaire>({
            items: luminaires ?? [],
            valueKey: 'id',
            labelKey: 'model',
            defaultValue: '0',
            defaultLabel: 'Todos os modelos',
          }),
        );
      } catch (error) {
        console.error(error);
        return;
      }
    });
  }, []);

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
        options={luminaireModels}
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
        options={groups}
        defaultValue="0"
        placeholder="Selecionar"
        responsive
      />
    </ContainerFilter>
  );
};
