'use client';

import MarkerMap from '~/components/map/marker-map';
import OccurrenceDetailsCard from './occurrence-details-card';

import { Card, Input, Label } from '@/components/ui';
import { LatLngExpression } from 'leaflet';
import { startTransition, useEffect, useState } from 'react';
import { Circle } from 'react-leaflet';
import { showOccurrenceHistoryAction } from '~/app/actions/occurrences';
import { SelectFilter } from '~/components/SelectFilter';
import { ALERT_ICON_OPTIONS } from '~/configs/map-icons';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { MapPoint } from '~/interfaces/map';
import { OccurrenceHistoryFilterProps, OccurrenceProps } from '~/interfaces/occurrences';
import { buildSelectOptions } from '~/misc/build-select-options';
import { getOccurrenceStatusLabel } from '../helpers/select-options';

const fillBlueOptions = { fillColor: 'red', color: 'red' };

export function OccurrenceForm({ occurrence }: { occurrence: OccurrenceProps }) {
  const { showError } = useMessageDialog();

  const [filters, setFilters] = useState<OccurrenceHistoryFilterProps>({
    remote_management_module: '',
    luminaire_model: '',
  });
  const [occurrenceHistory, setOccurrenceHistory] = useState<OccurrenceProps[]>([]);

  useEffect(() => {
    if (!occurrence?.id) return;

    startTransition(async () => {
      try {
        const response = await showOccurrenceHistoryAction(occurrence.id, filters);
        if (response.success) {
          setOccurrenceHistory(response.data ?? []);
        } else {
          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
          return;
        }
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar componentes.']);
        return;
      }
    });
  }, [showError, filters, occurrence]);

  // Configurações do mapa
  const lightingPoint = occurrence?.public_lighting_point;
  const mapPoints: MapPoint[] = lightingPoint
    ? [
        {
          id: lightingPoint.id,
          latitude: lightingPoint.latitude,
          longitude: lightingPoint.longitude,
          tag: lightingPoint.tag,
        },
      ]
    : [];

  const circlePosition: LatLngExpression | undefined = lightingPoint
    ? [parseFloat(lightingPoint.latitude), parseFloat(lightingPoint.longitude)]
    : undefined;

  return (
    <Card className="p-4">
      <div className="grid grid-cols-1 gap-4">
        <div className="grid  sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="occurrence_id">ID Ocorrência</Label>
            <Input id="occurrence_id" disabled value={occurrence?.id ?? ''} />
          </div>

          <div>
            <Label htmlFor="tag">Etiqueta Ponto IP</Label>
            <Input id="tag" disabled value={occurrence?.public_lighting_point.tag ?? ''} />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Input id="status" disabled value={getOccurrenceStatusLabel(occurrence?.status)} />
          </div>
        </div>

        <div>
          <MarkerMap
            points={mapPoints}
            iconOptions={ALERT_ICON_OPTIONS}
            minHeight="400px"
            emptyStateMessage={<p>Localização do ponto não disponível.</p>}
          >
            {circlePosition && (
              <Circle center={circlePosition} pathOptions={fillBlueOptions} radius={20} />
            )}
          </MarkerMap>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label htmlFor="address">Endereço do Ponto IP</Label>
            <Input id="address" disabled value={occurrence?.public_lighting_point.tag} />
          </div>
        </div>

        <div className="grid  sm:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="date_time_registration">Data e hora do registro</Label>
            <Input
              id="date_time_registration"
              disabled
              value={occurrence?.date_time_registration}
            />
          </div>

          <div>
            <Label htmlFor="date_time_receipt">Data e hora do recebimento</Label>
            <Input id="date_time_receipt" disabled value={occurrence?.date_time_receipt} />
          </div>

          <div>
            <Label htmlFor="date_time_sending_exati">Data e hora do envio Exati</Label>
            <Input
              id="date_time_sending_exati"
              disabled
              value={occurrence?.date_time_sending_exati}
            />
          </div>

          <div>
            <Label htmlFor="date_time_closing">Data e hora do envio Exati</Label>
            <Input
              id="date_time_closing"
              disabled
              value={occurrence?.date_time_closing ?? '----'}
            />
          </div>
        </div>

        <div className="font-bold text-base border-t pt-2">Detalhe</div>
        <OccurrenceDetailsCard occurrence={occurrence} />

        <div className="font-bold text-base border-t py-2">Histórico do Ponto IP</div>
        <div>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <SelectFilter
                label="Módulo IP"
                value={filters.remote_management_module}
                onChange={(val) => {
                  setFilters((prev) => ({
                    ...prev,
                    remote_management_module: val,
                    luminaire_model: '',
                  }));
                }}
                options={buildSelectOptions({
                  items: occurrence?.modules_with_occurrences,
                  valueKey: 'id',
                  labelKey: 'mac',
                })}
                defaultValue="0"
              />
            </div>

            <div>
              <SelectFilter
                label="Modelo da luminária"
                value={filters.luminaire_model}
                onChange={(val) => {
                  setFilters((prev) => ({
                    ...prev,
                    remote_management_module: '',
                    luminaire_model: val,
                  }));
                }}
                options={buildSelectOptions({
                  items: occurrence?.luminaires_with_occurrences,
                  valueKey: 'id',
                  labelKey: 'model',
                })}
                defaultValue="0"
              />
            </div>
          </div>
        </div>
        <div className="border rounded-md p-2">
          {!!occurrenceHistory.length ? (
            occurrenceHistory.map((item) => (
              <OccurrenceDetailsCard
                occurrence={item}
                key={`historyCard-${item.id}`}
                className="border-0 border-b-2 border-dashed"
              />
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum histórico encontrado.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
