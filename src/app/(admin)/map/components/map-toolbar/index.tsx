'use client';
import React, { useState } from 'react';
import { Button, Checkbox, Label } from '~/components/ui';
import { Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { PointFilters } from './components/point-filters';
import { AlertFilters } from './components/alert-filters';
import { AnomaliesFilters } from './components/anomalies-filters';

interface LayerDefinition {
  key: string;
  name: string;
  order: number;
}

interface MapToolbarProps {
  activeLayers: string[];
  toggleLayer: (layerKey: string) => void;
  allLayers: LayerDefinition[];
}

const MapToolbar = ({ activeLayers, toggleLayer, allLayers }: MapToolbarProps) => {
  // Estado para controlar se os filtros estão abertos (accordion)
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Estados para os filtros
  const [filters, setFilters] = useState({
    alert_type: undefined,
    anomaly_type: undefined,

    // Filtros Ocorrências
    occurrence_type: undefined,
    occurrence_subtype: undefined,
    occurrence_status: undefined,

    // Filtros Ponto IP
    point_type: undefined,
    point_region: undefined,
    luminaire_model: undefined,
    group: undefined,
  });

  const handleApplyFilters = () => {
    console.log('Aplicando filtros:', filters);
    setFiltersOpen(false);
  };

  console.log('o que chega de layer?', activeLayers);
  const renderCheckbox = ({ layer, label }: { layer: string; label: string }) => {
    const isChecked = activeLayers.includes(layer);

    const handleToggle = () => {
      console.log(`Toggling layer: ${layer}, currently: ${isChecked}`);
      toggleLayer(layer);
    };

    return (
      <Label className="flex items-center gap-2">
        <Checkbox
          checked={isChecked}
          onCheckedChange={handleToggle}
          className="bg-white border-gray-300 hover:bg-gray-50 data-[state=checked]:text-green-600 data-[state=checked]:bg-white data-[state=checked]:border-green-800"
        />
        <span className="text-sm">{label}</span>
      </Label>
    );
  };
  return (
    <div className="relative w-full z-[10000]">
      {/* Barra superior verde com controles de layer */}
      <div className="bg-green-600 text-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          {/* Controles de Layer */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Mostrar:</span>

            {allLayers
              .sort((a, b) => a.order - b.order)
              .map((layer) => (
                <div key={layer.key}>{renderCheckbox({ layer: layer.key, label: layer.name })}</div>
              ))}
          </div>

          {/* Botão Novo Ponto IP */}
          <div className="ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="bg-white text-green-600 hover:bg-green-50 border-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Novo Ponto IP
            </Button>
          </div>
        </div>
      </div>

      {/* Botão centralizado para abrir filtros */}
      <div className="flex justify-center bg-white border-b p-0">
        <span className="bg-green-600 relative top-[-15px] rounded p-0 border border-1 border-green-600 shadow-md">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`px-5 py-1 text-white hover:text-white hover:bg-green-700/20 rounded rounded-md text-sm font-medium bg-green-600`}
          >
            <div className="transition-transform duration-200">
              {filtersOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </button>
        </span>
      </div>

      {/* Seção de Filtros - Overlay que se sobrepõe ao mapa */}
      <div
        className={`absolute top-full left-0 right-0 z-[99999] bg-white border shadow-lg transition-all duration-300 ease-in-out ${
          filtersOpen
            ? 'opacity-100 max-h-[500px] translate-y-0'
            : 'opacity-0 max-h-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PointFilters />

            <AlertFilters />
            <AnomaliesFilters filters={filters} setFilters={setFilters} />
          </div>

          {/* Botão Filtrar */}
          <div className="flex justify-center mt-4">
            <Button
              onClick={handleApplyFilters}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 transition-colors duration-200"
            >
              Filtrar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapToolbar;
