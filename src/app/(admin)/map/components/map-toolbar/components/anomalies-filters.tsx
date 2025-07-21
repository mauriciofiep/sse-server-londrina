import React from 'react';
import { SelectFilter } from '~/components/SelectFilter';

export const AnomaliesFilters = ({ filters, setFilters }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold text-gray-800 mb-3">Filtros de anormalidade</h3>
      <SelectFilter
        label="Tipo de Anormalidade"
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
  );
};
