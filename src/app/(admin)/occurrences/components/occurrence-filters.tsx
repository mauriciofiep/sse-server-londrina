import { CardFilters } from '~/components/layout/card-filters';
import { SelectFilter } from '~/components/SelectFilter';
import { Input } from '~/components/ui';
import { OccurrenceFiltersProps } from '~/interfaces/occurrences';
import {
  SelectStatusOption,
  SelectSubTypeOption,
  SelectTypeOption,
} from '../helpers/select-options';

export interface Props<T> {
  filters: T;
  setFilters: React.Dispatch<React.SetStateAction<T>>;
}

export const OccurrenceListFilters = <T extends OccurrenceFiltersProps>({
  filters,
  setFilters,
}: Props<T>) => {
  return (
    <CardFilters breakpoint="lg">
      {/* Filtro descrição */}
      <div className="flex-1 min-w-[180px]">
        <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="search">
          Pesquisar
        </label>
        <Input
          id="search"
          placeholder="Pesquisar por ID da Ocorrência, Código do Gateway, Código do Dispositivo"
          value={filters?.search}
          onChange={(e) => {
            setFilters((prev) => ({
              ...prev,
              search: e.target.value,
              page: 1,
            }));
          }}
          className="w-full"
        />
      </div>

      {/* Filtro de Status */}
      <SelectFilter
        label="Tipo"
        value={filters?.type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({
            ...prev,
            type: val,
            page: 1,
          }));
        }}
        options={[{ value: '50', label: 'Todos' }, ...SelectTypeOption]}
        defaultValue="50"
      />

      <SelectFilter
        label="Subtipo"
        value={filters?.sub_type ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({
            ...prev,
            sub_type: val,
            page: 1,
          }));
        }}
        options={[{ value: '50', label: 'Todos' }, ...SelectSubTypeOption]}
        defaultValue="50"
      />

      {/* Filtro de Modo de Operação */}
      <SelectFilter
        value={filters?.status ?? ''}
        onChange={(val) => {
          setFilters((prev) => ({
            ...prev,
            status: val,
            page: 1,
          }));
        }}
        options={[{ value: '51', label: 'Todos' }, ...SelectStatusOption]}
        defaultValue="51"
      />

      <div className="flex flex-col sm:flex-row gap-4">
        {/* Data Inicial */}
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
            Data Inicial
          </label>
          <Input
            id="startDate"
            placeholder="Data Inicial"
            type="date"
            value={filters?.start_date}
            onChange={(e) => {
              setFilters((prev) => ({
                ...prev,
                start_date: e.target.value,
                page: 1,
              }));
            }}
            className="w-[150px]"
          />
        </div>

        {/* Data Final */}
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
            Data Final
          </label>
          <Input
            id="endDate"
            placeholder="Data Final"
            type="date"
            value={filters?.end_date}
            onChange={(e) => {
              setFilters((prev) => ({
                ...prev,
                end_date: e.target.value,
                page: 1,
              }));
            }}
            className="w-[150px]"
          />
        </div>
      </div>
    </CardFilters>
  );
};
