import React from 'react';

export const AlertFilters = ({ filters, handleFilterChange }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold text-gray-800 mb-3">Filtros Alertas</h3>

      <div className="flex items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Alerta</label>
          <select
            value={filters.tipoAlerta}
            onChange={(e) => handleFilterChange('tipoAlerta', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">---</option>
            <option value="critico">Crítico</option>
            <option value="aviso">Aviso</option>
            <option value="informacao">Informação</option>
          </select>
        </div>
      </div>
    </div>
  );
};
