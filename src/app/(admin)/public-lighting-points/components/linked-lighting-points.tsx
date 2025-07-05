import { SquareDashedMousePointer, Trash } from 'lucide-react';
import React from 'react';
import { Column, DataTable } from '~/components/DataTable';
import { Button } from '~/components/ui';
import { LightingPoint } from '~/interfaces/public-lighting-point';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';

interface LinkedLightingPointsProps {
  isPending: boolean;
  readOnly: boolean;
}
export default function LinkedLightingPoints({ isPending, readOnly }: LinkedLightingPointsProps) {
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
              onClick={() => console.log('Remove button clicked', item)}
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

      <div className="grid grid-cols-1 md:grid-cols-4 mb-4">
        <Button
          type="button"
          disabled={readOnly || isPending}
          onClick={() => console.log('Add component button clicked')}
        >
          <SquareDashedMousePointer /> Selecionar Pontos Ip
        </Button>
      </div>

      <DataTable<LightingPoint>
        columns={columns}
        data={[
          {
            id: 9301,
            tag: 19433,
            group_id: null,
            point_type: 'O',
            is_risk_area_for_wiring_theft: false,
            consumer_unit_code: undefined,
            photo_lighting_point: undefined,
            latitude: '-23.326170',
            longitude: '-51.110780',
            region: 'L',
            postal_code: 86037450,
            public_place: 'R ANTONIO TORRES',
            number: 85,
            neighborhood: 'CONJUNTO GUILHERME DE ABREU PIRES',
            is_super: false,
            luminaires_count: null,
            observation: undefined,
            status: 1,
            abnormality: undefined,
            abnormality_label: null,
            group: null,
          },
          {
            id: 9302,
            tag: 19434,
            group_id: null,
            point_type: 'O',
            is_risk_area_for_wiring_theft: false,
            consumer_unit_code: undefined,
            photo_lighting_point: undefined,
            latitude: '-23.326180',
            longitude: '-51.110770',
            region: 'N',
            postal_code: 86037450,
            public_place: 'R JOÃO PESSOA',
            number: 100,
            neighborhood: 'JARDIM DO LAGO',
            is_super: false,
            luminaires_count: null,
            observation: '',
            status: 1,
            abnormality: undefined,
            abnormality_label: null,
            group: null,
          },
          {
            id: 9303,
            tag: 19435,
            group_id: null,
            point_type: 'O',
            is_risk_area_for_wiring_theft: false,
            consumer_unit_code: undefined,
            photo_lighting_point: undefined,
            latitude: '-23.326190',
            longitude: '-51.110760',
            region: 'S',
            postal_code: 86037450,
            public_place: 'AV TIRADENTES',
            number: 55,
            neighborhood: 'CENTRO',
            is_super: false,
            luminaires_count: null,
            observation: '',
            status: 1,
            abnormality: undefined,
            abnormality_label: null,
            group: null,
          },
          {
            id: 9304,
            tag: 19436,
            group_id: null,
            point_type: 'O',
            is_risk_area_for_wiring_theft: false,
            consumer_unit_code: undefined,
            photo_lighting_point: undefined,
            latitude: '-23.326200',
            longitude: '-51.110750',
            region: 'O',
            postal_code: 86037450,
            public_place: 'R MARIA DE LOURDES',
            number: 12,
            neighborhood: 'VILA NOVA',
            is_super: false,
            luminaires_count: null,
            observation: '',
            status: 1,
            abnormality: undefined,
            abnormality_label: null,
            group: null,
          },
        ]}
        loading={isPending}
        noDataMessage="Nenhum dado disponível"
      />
    </>
  );
}
