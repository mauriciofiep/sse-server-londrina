'use client';
import { ChevronDown, ChevronUp, Plus, PointerOff } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { showAction as listParameters } from '~/app/actions/parameters';
import { Button, Checkbox, Label } from '~/components/ui';
import { useMapCreation } from '~/contexts/map-creation-context';
import { MapFiltersProps, MapToolbarProps } from '~/interfaces/map';
import { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';
import { isLayerActive, showFilter } from '../../helpers/helpers';
import { AlertFilters } from './components/alert-filters';
import { AnomaliesFilters } from './components/anomalies-filters';
import { OccurrenceFilters } from './components/occurrence-filters';
import { PointFilters } from './components/point-filters';

const MapToolbar = ({
  activeLayers,
  toggleLayer,
  allLayers,
  submitFilters,
  tags,
  setNewPoint,
}: MapToolbarProps) => {
  const { activatePointCreation, cancelPointCreation, isCreatingPoint } = useMapCreation();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<MapFiltersProps>({});
  const [parameters, setParameters] = useState<PlatformParameters | null>(null);

  const getParameters = useCallback(async () => {
    try {
      const response = await listParameters();
      if (response.success && response.data) {
        sessionStorageHelper.set('parameters-platform', response.data[0]);
        setParameters(response.data[0]);
      }
    } catch (error) {
      console.error('Erro ao buscar parâmetros:', error);
    }
  }, []);

  const handleSubmiteFilters = () => {
    submitFilters(filters);
    setFiltersOpen(false);
  };

  const handleClearFilters = () => {
    submitFilters({});
    setFiltersOpen(false);
  };

  const renderCheckbox = ({ layer, label }: { layer: string; label: string }) => {
    const isChecked = isLayerActive(layer, activeLayers);

    const handleToggle = () => {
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

  // Criação de ponto
  const handleNewPointClick = () => {
    // Ativar modo de criação no mapa
    activatePointCreation();
    setNewPoint(true);
  };

  const handleCancelCreation = () => {
    cancelPointCreation();
    setNewPoint(false);
  };

  useEffect(() => {
    getParameters();
  }, [getParameters]);

  return (
    <div className="relative w-full z-[48]">
      {/* Barra superior verde com controles de layer */}
      <div className="bg-green-600 text-white px-4 py-5 md:py-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          {/* Controles de Layer */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <span className="text-sm font-medium shrink-0">Mostrar:</span>

            <div className="flex flex-wrap gap-2 sm:gap-3">
              {allLayers
                .filter((layer) => {
                  if (layer.key === 'vw_alert_points' && !parameters?.manage_alerts) {
                    return false;
                  }

                  if (layer.key === 'vw_anomaly_points' && !parameters?.manage_anomalies) {
                    return false;
                  }

                  return true;
                })
                .sort((a, b) => a.order - b.order)
                .map((layer) => (
                  <div key={layer.key}>
                    {renderCheckbox({ layer: layer.key, label: layer.name })}
                  </div>
                ))}
              <div key="key-tag">
                <Label className="flex items-center gap-2">
                  <Checkbox
                    checked={tags.showTags}
                    onCheckedChange={tags.setShowTags}
                    className="bg-white border-gray-300 hover:bg-gray-50 data-[state=checked]:text-green-600 data-[state=checked]:bg-white data-[state=checked]:border-green-800"
                  />
                  <span className="text-sm">Etiqueta</span>
                </Label>
              </div>
            </div>
          </div>

          {/* Botão Novo Ponto IP */}
          <div className="flex justify-center sm:ml-auto sm:justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              className="bg-white text-green-600 hover:bg-green-50 border-white"
              onClick={handleNewPointClick}
              disabled={isCreatingPoint}
            >
              <Plus className="h-4 w-4 mr-1" />
              {isCreatingPoint ? 'Criando Ponto...' : 'Novo Ponto IP'}
            </Button>
            {isCreatingPoint && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancelCreation}
                className="bg-white text-green-600 hover:bg-green-50 border-white"
              >
                <PointerOff className="h-4 w-4 mr-1" />
                Cancelar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Botão centralizado para abrir filtros */}
      <div className="flex justify-center bg-white border-b p-0">
        <span className="bg-green-600 relative top-[-15px] rounded p-0 border border-1 border-green-600 shadow-md">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`px-5 py-1 text-white hover:text-white hover:bg-green-700/20 rounded rounded-md text-sm font-medium bg-green-600`}
            disabled={activeLayers.length < 1}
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
        className={`absolute top-full left-0 right-0 z-[49] bg-white border shadow-lg transition-all duration-300 ease-in-out ${
          filtersOpen
            ? 'opacity-100 max-h-[500px] translate-y-0'
            : 'opacity-0 max-h-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-1 gap-4">
            {/* Renderizar apenas filtros das layers ativas */}
            {showFilter('point', activeLayers) && (
              <PointFilters filters={filters} setFilters={setFilters} />
            )}

            {showFilter('alert', activeLayers) && (
              <AlertFilters filters={filters} setFilters={setFilters} />
            )}

            {showFilter('anomaly', activeLayers) && (
              <AnomaliesFilters filters={filters} setFilters={setFilters} />
            )}

            {showFilter('occurrence', activeLayers) && (
              <OccurrenceFilters filters={filters} setFilters={setFilters} />
            )}
          </div>

          {/* Botão Filtrar */}
          <div className="flex justify-center mt-4 gap-4">
            <Button variant={'outline'} onClick={handleClearFilters}>
              Limpar filtros
            </Button>

            <Button variant={'default'} onClick={handleSubmiteFilters}>
              Filtrar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapToolbar;
