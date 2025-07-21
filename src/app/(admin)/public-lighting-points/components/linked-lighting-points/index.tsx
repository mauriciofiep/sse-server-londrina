import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Modal from '~/components/Modal';

import { Button } from '~/components/ui';
import { config } from '~/configs/config';
import { Column, DataTable } from '~/components/DataTable';
import { SquareDashedMousePointer, Trash } from 'lucide-react';
import { LightingPoint } from '~/interfaces/public-lighting-point';
// import { useLinkedLightingPoints } from './hooks/use-linked-lighting-points';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { useLinkedLightingPoints } from './hooks/use-linked-lighting-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), {
  ssr: false,
});

interface LinkedLightingPointsProps {
  isPending: boolean;
  readOnly: boolean;
  point_id: number | undefined;
  onChangeLinkedPoints: (points: LightingPoint[]) => void;
  onChangePointsToUnlink?: (pointIds: number[]) => void;
}

export default function LinkedLightingPoints({
  isPending,
  readOnly,
  point_id,
  onChangeLinkedPoints,
  onChangePointsToUnlink,
}: LinkedLightingPointsProps) {
  const initialCenter: [number, number] = config.geoserver.initialCenter;
  const [show, setShow] = useState<boolean>(false);

  // Hook customizado para gestão de pontos
  const {
    finalPoints,
    loading,
    handlePointClick,
    handlePolygonChange,
    handleRemovePoint,
    layerDefinitions,
  } = useLinkedLightingPoints({ point_id, onChangeLinkedPoints, onChangePointsToUnlink });

  const columns: Column<LightingPoint>[] = [
    {
      key: 'tag',
      header: 'Etiqueta',
      width: 'w-[100px]',
      render: (item) => item.tag,
    },
    {
      key: 'address',
      header: 'Endereço',
      width: 'min-w-[250px]',
      render: (item) => getPublicLightingPointAddress(item),
    },
    {
      key: 'action',
      header: 'Operações',
      className: 'text-center',
      width: 'w-[120px]',
      render: (item) => (
        <div className="text-center">
          <div className="inline-flex items-center gap-3">
            <Button
              type="button"
              size={'sm'}
              variant={'actionLink'}
              onClick={() => {
                handleRemovePoint(item.id);
              }}
              className="p-0"
              title="Remover"
              disabled={readOnly}
            >
              <Trash />
            </Button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Pontos IP controlados</h3>

      <div className="grid grid-cols-1 md:grid-cols-4 mb-4 gap-2">
        <Button
          type="button"
          disabled={readOnly || isPending || loading}
          onClick={() => setShow(true)}
        >
          <SquareDashedMousePointer /> Selecionar pontos
        </Button>
      </div>

      <DataTable<LightingPoint>
        columns={columns}
        data={finalPoints}
        loading={isPending || loading}
        noDataMessage="Nenhum ponto ornamental vinculado"
      />

      {/* Modal do Mapa de pontos ornamenais */}
      <Modal
        open={show}
        onClose={() => setShow(false)}
        title="Selecionar pontos ornamentais"
        size="xl"
        showCloseButton
        showCloseButtonText="Selecionar"
      >
        <GeoServerMap
          center={initialCenter}
          zoom={13}
          layerDefinitions={layerDefinitions}
          enableDrawing={true}
          readOnly={false}
          onPointClick={handlePointClick}
          onPolygonChange={handlePolygonChange}
        />
      </Modal>
    </>
  );
}
