'use client';

import { Card, Input, Label } from '@/components/ui';
import { TriangleAlert } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { updateAlertStatusAction } from '~/app/actions/alerts';
import { ActionButton, LinkButton } from '~/components/actions';
import { Column, DataTable } from '~/components/DataTable';
import { ROUTES } from '~/configs/routes';
import { AlertType } from '~/constants/alert';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { AlertProps, AlertPublicLightingPoint } from '~/interfaces/alerts';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { calculateCenter, MarkerData } from '../../../../misc/map-utils';
import { getAlertStatusLabel } from '../helpers/select-options';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });
interface AlertFormProps {
  alert: AlertProps;
  isMapView?: boolean;
}

export const AlertForm = ({ alert, isMapView = false }: AlertFormProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();
  const columns: Column<AlertPublicLightingPoint>[] = [
    { key: 'tag', header: 'Etiqueta Ponto IP', width: 'w-[140px]', render: (point) => point.tag },
    { key: 'address', header: 'Endereço', render: (point) => getPublicLightingPointAddress(point) },
  ];

  const [cqlFilter, setCqlFilter] = useState<string | undefined>(undefined);

  const handleUpdateStatus = async (status: number) => {
    startTransition(async () => {
      const result = await updateAlertStatusAction(alert.id, { status });

      const msg = [] as string[];

      if (!result.success) {
        msg.push(result.error || 'Ocorreu um erro desconhecido.');
        showError('Erro', msg);
        return;
      }

      msg.push(result.message || 'Status do alerta atualizado com sucesso.');
      showSuccess('Sucesso', msg);

      router.push(ROUTES.ALERTS);
    });
  };

  const layerDefinitions = [
    {
      key: 'vw_alert_points',
      typeName: 'cml_londrina:vw_alert_points',
      style: 'alert_points',
      name: 'Pontos IP',
      clickable: true,
      checked: true,
      order: 1,
      geometryField: 'geom',
      srid: 4326,
      cqlFilter: cqlFilter,
    },
  ];

  const mapPoints: MarkerData[] = alert?.public_lighting_point.map((point) => ({
    id: point.id,
    position: [parseFloat(point.latitude), parseFloat(point.longitude)],
  }));

  const initialCenter = calculateCenter(mapPoints);

  useEffect(() => {
    if (!alert?.id) return;
    setCqlFilter(`id_alert = ${alert.id}`);
  }, [alert]);

  return (
    <Card className="p-4">
      <div className="grid grid-cols-1 gap-4">
        <div className="grid  sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="alert_id">ID do alerta</Label>
            <Input id="alert_id" disabled value={alert?.id ?? ''} />
          </div>

          <div>
            <Label htmlFor="date_time_registration">Data e hora do registro</Label>
            <Input
              id="date_time_registration"
              disabled
              value={alert?.date_time_registration ?? ''}
            />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Input id="status" disabled value={getAlertStatusLabel(alert?.status)} />
          </div>
        </div>
        {!isMapView && (
          <>
            <div>
              <GeoServerMap
                center={initialCenter}
                zoom={11}
                layerDefinitions={layerDefinitions}
                readOnly
              />
            </div>
            <div className="grid  sm:grid-cols-3 gap-4">
              <ActionButton
                label="Marcar como falso positivo"
                permission="register_theft_analysis"
                variant="default"
                onClick={() => handleUpdateStatus(Number(AlertType.FALSE_POSITIVE))}
              />

              <ActionButton
                label="Marcar como furto não mitigado"
                icon={<TriangleAlert />}
                permission="register_theft_analysis"
                variant="default"
                onClick={() =>
                  handleUpdateStatus(Number(AlertType.CONFIRMED_AND_UNMITIGATED_THEFT))
                }
              />

              <ActionButton
                label="Marcar como furto mitigado"
                permission="register_theft_analysis"
                variant="default"
                onClick={() => handleUpdateStatus(Number(AlertType.CONFIRMED_AND_MITIGATED_THEFT))}
              />
            </div>
          </>
        )}

        <div className="font-bold text-base border-t pt-2">Pontos IP</div>
        <div className="flex-1 overflow-auto">
          <DataTable<AlertPublicLightingPoint>
            columns={columns}
            data={alert?.public_lighting_point ?? []}
            loading={isPending}
            noDataMessage="Nenhum Endereço encontrado."
          />
        </div>
      </div>
      {!isMapView && (
        <div className="flex justify-end space-x-4 mt-4">
          <LinkButton
            label="Voltar"
            className="bg-green-600 text-white"
            variant="outline"
            href={ROUTES.ALERTS}
          />
        </div>
      )}
    </Card>
  );
};
