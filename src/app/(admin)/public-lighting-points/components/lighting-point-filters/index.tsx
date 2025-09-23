import { Dispatch } from 'react';
import { CardFilters } from '~/components/layout/card-filters';
import { SelectFilter } from '~/components/SelectFilter';
import { Input } from '~/components/ui';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { LightingPointFilters } from '~/interfaces/public-lighting-point';
import { basePointTypeOptions, baseRegionOptions } from '../../helpers/select-options';

const LightingPointFiltersComponent = ({
  filters,
  setFilters,
  luminaireTypeOptions,
  groupOptions,
}: {
  filters: LightingPointFilters;
  setFilters: Dispatch<React.SetStateAction<LightingPointFilters>>;
  luminaireTypeOptions: DefaultSelectOptions[];
  groupOptions: DefaultSelectOptions[];
}) => {
  return (
    <CardFilters breakpoint="md">
      {/* Filtro descrição */}
      <div className="flex-1 md:min-w-[180px]">
        <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
          Pesquisar Endereço
        </label>
        <Input
          id="search"
          placeholder="Buscar por endereço"
          value={filters?.address}
          onChange={(e) => {
            setFilters((prev) => ({
              ...prev,
              address: e.target.value,
              page: 1,
            }));
          }}
          className="w-full"
        />
      </div>

      <div className="flex-1 md:min-w-[180px]">
        <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
          Pesquisar Etiqueta
        </label>
        <Input
          id="search"
          placeholder="Buscar por Etiqueta"
          value={filters?.tag}
          onChange={(e) => {
            setFilters((prev) => ({
              ...prev,
              tag: e.target.value,
              page: 1,
            }));
          }}
          className="w-full"
        />
      </div>

      {/* Filtro de Tipo */}
      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Tipo do ponto"
          value={filters?.point_type ?? ''}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              point_type: val,
              page: 1,
            }));
          }}
          options={[...[{ label: 'Todos', value: '0' }], ...basePointTypeOptions]}
          defaultValue="0"
          responsive
        />
      </div>

      {/* Filtro de Região */}
      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Região"
          value={filters?.region ?? ''}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              region: val,
              page: 1,
            }));
          }}
          options={[...[{ label: 'Todos', value: '0' }], ...baseRegionOptions]}
          defaultValue="0"
          responsive
        />
      </div>

      {/* Filtro de Modelo */}
      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Modelo da luminária"
          value={filters?.type_luminaire ?? ''}
          onChange={(val) => {
            setFilters((prev) => ({
              ...prev,
              type_luminaire: val,
              page: 1,
            }));
          }}
          options={luminaireTypeOptions}
          defaultValue="0"
          responsive
        />
      </div>

      {/* Filtro de grupo*/}
      <div className="flex-1 md:min-w-[180px]">
        <SelectFilter
          label="Grupo"
          value={filters?.group_id ?? ''}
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
    </CardFilters>
  );
};

export default LightingPointFiltersComponent;
