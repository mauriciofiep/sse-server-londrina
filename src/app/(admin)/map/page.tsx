'use client';
import dynamic from 'next/dynamic';
import PageLayout from '~/components/layout/PageLayout';
// import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';

import { ROUTES } from '~/configs/routes';
// import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { config } from '~/configs/config';
import { MapCreationProvider } from '~/contexts/map-creation-context';
import MapToolbar from './components/map-toolbar';
import { ModalActions } from './components/modal-actions';
import { useMapPoints } from './hooks/use-map-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });

export default function Map() {
  const initialCenter = config.geoserver.initialCenter;
  const cursorStyle = 'cursor-copy';

  const [showTags, setShowTags] = useState<boolean>(false);
  const [newPoint, setNewPoint] = useState<boolean>(false);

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
        />

        <GeoServerMap
          id="geo-server-map"
          center={initialCenter}
          zoom={13}
          layerDefinitions={layerDefinitions}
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
        />
      </PageLayout>
    </MapCreationProvider>
  );
}
