'use client';
import dynamic from 'next/dynamic';
import PageLayout from '~/components/layout/PageLayout';

import { useEffect, useState } from 'react';
import { showCommandStatus } from '~/app/actions/command';
import { showAction as listParameters } from '~/app/actions/parameters';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { useProfile } from '~/contexts/ProfileContext';
import { MapCreationProvider } from '~/contexts/map-creation-context';
import { CommandStatus } from '~/interfaces/commands';
import { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';
import MapToolbar from './components/map-toolbar';
import { ModalActions } from './components/modal-actions';
import { filterLayersByPermissions, hasRequiredPermissionMap } from './helpers/helpers';
import { useMapPoints } from './hooks/use-map-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });

export default function Map() {
  const initialCenter = config.geoserver.initialCenter;
  const cursorStyle = 'cursor-copy';
  const profile = useProfile();
  const permissions = [
    'view_ip_point',
    'create_ip_point',
    'view_occurrences',
    'view_alert',
    'view_abnormalities',
  ];

  const [showTags, setShowTags] = useState<boolean>(false);
  const [newPoint, setNewPoint] = useState<boolean>(false);
  const [parameters, setParameters] = useState<PlatformParameters | null>(null);
  const [commandStatus, setCommandStatus] = useState<CommandStatus[]>([]);
  const [mapRefreshKey, setMapRefreshKey] = useState<number>(0);

  const getParameters = async () => {
    try {
      const response = await listParameters();
      if (!response.success || !response.data) {
        throw new Error('teste');
      }
      const data = response.data[0];
      sessionStorageHelper.set('parameters-platform', data);

      setParameters(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleMapRefresh = () => {
    setMapRefreshKey((prev) => prev + 1);
  };

  const {
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
    activeLayers,
    toggleLayer,
    allLayers,
    setAppliedFilters,
    showModalActions,
    setShowModalActions,
    pointsSelection,
  } = useMapPoints({ showTags });

  useEffect(() => {
    const element = document.getElementById('geo-server-map');
    if (element) {
      if (newPoint) {
        element.classList.add(cursorStyle);
      } else {
        element.classList.remove(cursorStyle);
      }
    }
  }, [newPoint]);

  const fetchCommandStatus = async () => {
    try {
      const response = await showCommandStatus();
      if (!response.success || !response.data) {
        throw new Error('teste');
      }

      setCommandStatus(response.data.commands);
    } catch (error) {
      console.log('command status', error);
    }
  };

  useEffect(() => {
    getParameters();
    fetchCommandStatus();
  }, []);

  // Filtra layers baseado nas permissões usando o helper reutilizável
  const authorizedLayer = filterLayersByPermissions(
    layerDefinitions,
    profile,
    permissions,
    parameters,
  );

  if (
    !hasRequiredPermissionMap({
      profile,
      permissions,
      requiredPermissions: permissions,
    })
  ) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden mx-4">
        <div className="flex-1 overflow-hidden">
          <div className="flex flex-col items-center justify-center h-full">
            <h1 className="text-4xl font-semibold text-gray-800">Não Autorizado</h1>
            <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MapCreationProvider>
      <PageLayout routeKey={ROUTES.MAP} title="">
        {/* Controle de layers customizável */}
        <MapToolbar
          activeLayers={activeLayers}
          toggleLayer={toggleLayer}
          allLayers={allLayers}
          submitFilters={setAppliedFilters}
          tags={{ showTags, setShowTags }}
          setNewPoint={setNewPoint}
          parameters={parameters}
          permissions={permissions}
        />

        <GeoServerMap
          key={mapRefreshKey}
          id="geo-server-map"
          center={initialCenter}
          zoom={13}
          layerDefinitions={authorizedLayer}
          enableDrawing={true}
          readOnly={false}
          onPointClick={handlePointClick}
          onPolygonChange={handlePolygonChange}
          minHeight="calc(100vh - 200px)"
          className={newPoint ? 'cursor-progress' : ''}
        />

        <ModalActions
          show={showModalActions}
          setShow={setShowModalActions}
          selectedPoints={pointsSelection}
          parameters={parameters}
          onMapRefresh={handleMapRefresh}
          commandStatus={commandStatus}
        />
      </PageLayout>
    </MapCreationProvider>
  );
}
