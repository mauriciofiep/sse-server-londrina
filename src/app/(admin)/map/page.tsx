'use client';
import dynamic from 'next/dynamic';
import PageLayout from '~/components/layout/PageLayout';
// import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';

import { ROUTES } from '~/configs/routes';
// import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { config } from '~/configs/config';
import MapToolbar from './components/map-toolbar';
import { ModalActions } from './components/modal-actions';
import { useMapPoints } from './hooks/use-map-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });

export default function Map() {
  // const router = useRouter();
  const initialCenter = config.geoserver.initialCenter;

  const [showTags, setShowTags] = useState<boolean>(false);

  // const handleTemporaryModeCreate = () => {
  //   TemporaryModePointSelector.set([1, 2, 3, 4, 40]);
  //   router.push(ROUTES.OPERATION_MODES_TEMPORARY_NEW);
  // };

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

  return (
    <PageLayout routeKey={ROUTES.MAP} title="">
      {/* Controle de layers customizável */}
      <MapToolbar
        activeLayers={activeLayers}
        toggleLayer={toggleLayer}
        allLayers={allLayers}
        submitFilters={setAppliedFilters}
        tags={{ showTags, setShowTags }}
      />

      <GeoServerMap
        center={initialCenter}
        zoom={13}
        layerDefinitions={layerDefinitions}
        enableDrawing={true}
        readOnly={false}
        onPointClick={handlePointClick}
        onPolygonChange={handlePolygonChange}
        minHeight="calc(100vh - 200px)"
      />

      <ModalActions
        show={showModalActions}
        setShow={setShowModalActions}
        selectedPoints={pointsSelection}
      />
      {/* <Button type="button" onClick={handleTemporaryModeCreate}>
        Modos de operação temporário
      </Button> */}
    </PageLayout>
  );
}
