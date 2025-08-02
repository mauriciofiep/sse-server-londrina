'use client';

import { Card, Input, Label } from '@/components/ui';
import { LatLngExpression } from 'leaflet';
import { Info } from 'lucide-react';
import dynamic from 'next/dynamic';
import { startTransition, useEffect, useState } from 'react';
import { showOccurrenceHistoryAction } from '~/app/actions/occurrences';
import { SelectFilter } from '~/components/SelectFilter';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { OccurrenceHistoryFilterProps, OccurrenceProps } from '~/interfaces/occurrences';
import { apiFormatDate } from '~/misc/api-format-date';
import { buildSelectOptions } from '~/misc/build-select-options';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { getOccurrenceStatusLabel } from '../helpers/select-options';
import OccurrenceDetailsCard from './occurrence-details-card';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });

export function OccurrenceForm({
  occurrence,
  isMapView = false,
  onClick,
}: {
  occurrence: OccurrenceProps;

  // Funcionalidades para o mapa
  isMapView?: boolean;
  onClick?: () => void;
}) {
  const { showError } = useMessageDialog();

  const [filters, setFilters] = useState<OccurrenceHistoryFilterProps>({
    remote_management_module: '',
    luminaire_model: '',
  });
  const [occurrenceHistory, setOccurrenceHistory] = useState<OccurrenceProps[]>([]);
  const [cqlFilter, setCqlFilter] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!occurrence?.id) return;

    setCqlFilter(`id_occurrence = ${occurrence.id}`);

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

  const lightingPoint = occurrence?.public_lighting_point;
  const layerDefinitions = [
    {
      key: 'vw_public_lighting_points',
      typeName: 'cml_londrina:vw_occurrence_points',
      style: 'occurrence_points',
      name: 'Pontos IP',
      clickable: true,
      checked: true,
      order: 1,
      geometryField: 'geom',
      srid: 4326,
      cqlFilter: cqlFilter,
    },
  ];

  const circlePosition: LatLngExpression = lightingPoint
    ? [parseFloat(lightingPoint.latitude), parseFloat(lightingPoint.longitude)]
    : [-23.3101, -51.1628];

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
            <div className="flex justify-center items-center gap-2">
              <Input id="tag" disabled value={occurrence?.public_lighting_point.tag ?? ''} />
              {isMapView && (
                <span title="Informações do ponto">
                  <Info
                    onClick={onClick}
                    className="cursor-pointer text-gray-400 hover:text-gray-600"
                  />
                </span>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Input id="status" disabled value={getOccurrenceStatusLabel(occurrence?.status)} />
          </div>
        </div>

        {!isMapView && (
          <div>
            <GeoServerMap
              center={circlePosition}
              zoom={16}
              layerDefinitions={layerDefinitions}
              readOnly
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label htmlFor="address">Endereço do Ponto IP</Label>
            <Input
              id="address"
              disabled
              value={getPublicLightingPointAddress(occurrence?.public_lighting_point)}
            />
          </div>
        </div>

        <div className="grid  sm:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="date_time_registration">Data e hora do registro</Label>
            <Input
              id="date_time_registration"
              disabled
              value={apiFormatDate({ date: occurrence?.date_time_registration })}
            />
          </div>

          <div>
            <Label htmlFor="date_time_receipt">Data e hora do recebimento</Label>
            <Input
              id="date_time_receipt"
              disabled
              value={apiFormatDate({ date: occurrence?.date_time_receipt })}
            />
          </div>

          <div>
            <Label htmlFor="date_time_sending_exati">Data e hora do envio Exati</Label>
            <Input
              id="date_time_sending_exati"
              disabled
              value={apiFormatDate({ date: occurrence?.date_time_sending_exati })}
            />
          </div>

          <div>
            <Label htmlFor="date_time_closing">Data e hora do envio Exati</Label>
            <Input
              id="date_time_closing"
              disabled
              value={apiFormatDate({ date: occurrence?.date_time_closing }) ?? '----'}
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
