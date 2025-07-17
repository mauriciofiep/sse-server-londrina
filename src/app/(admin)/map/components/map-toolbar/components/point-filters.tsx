import React from 'react';

export const PointFilters = ({ filters, handleFilterChange }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold text-gray-800 mb-3">Filtros Ponto IP</h3>

      {/* Status Radio Buttons */}
      <div className="flex flex-wrap gap-4 mb-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="pontoStatus"
            value="todos"
            checked={filters.pontoStatus === 'todos'}
            onChange={(e) => handleFilterChange('pontoStatus', e.target.value)}
            className="text-green-600"
          />
          <span className="text-sm">Ponto IP - Todos</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="pontoStatus"
            value="ativos"
            checked={filters.pontoStatus === 'ativos'}
            onChange={(e) => handleFilterChange('pontoStatus', e.target.value)}
            className="text-green-600"
          />
          <span className="text-sm">Ponto IP - Ativos</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="pontoStatus"
            value="inativos"
            checked={filters.pontoStatus === 'inativos'}
            onChange={(e) => handleFilterChange('pontoStatus', e.target.value)}
            className="text-green-600"
          />
          <span className="text-sm">Ponto IP - Inativos</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="pontoStatus"
            value="telegestao"
            checked={filters.pontoStatus === 'telegestao'}
            onChange={(e) => handleFilterChange('pontoStatus', e.target.value)}
            className="text-green-600"
          />
          <span className="text-sm">Ponto IP - Com telegestão</span>
        </label>
      </div>

      {/* Selects */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de ponto IP</label>
          <select
            value={filters.tipoRegiaoIP}
            onChange={(e) => handleFilterChange('tipoRegiaoIP', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">Região</option>
            <option value="centro">Centro</option>
            <option value="norte">Norte</option>
            <option value="sul">Sul</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Modelo da Luminária
          </label>
          <select
            value={filters.modeloLuminaria}
            onChange={(e) => handleFilterChange('modeloLuminaria', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">---</option>
            <option value="led">LED</option>
            <option value="halogenio">Halogênio</option>
            <option value="fluorescente">Fluorescente</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Grupo</label>
          <select
            value={filters.grupo}
            onChange={(e) => handleFilterChange('grupo', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">---</option>
            <option value="grupo1">Grupo 1</option>
            <option value="grupo2">Grupo 2</option>
            <option value="grupo3">Grupo 3</option>
          </select>
        </div>
      </div>
    </div>
  );
};
