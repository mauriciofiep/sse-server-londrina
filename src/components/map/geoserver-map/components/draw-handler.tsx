/**
 * DrawHandler - Componente para desenho e edição de polígonos em mapas Leaflet
 *
 * Este componente fornece uma interface de desenho para criação e edição de polígonos
 * utilizando a biblioteca react-leaflet-draw. Quando o usuário cria, edita ou remove
 * um polígono, o componente converte a geometria para formato WKT (Well-Known Text)
 * e notifica a mudança através de callback.
 *
 * @component
 * @example
 * <MapContainer>
 *   <DrawHandler onPolygonChange={(wkt) => console.log(wkt)} />
 * </MapContainer>
 *
 * @param {Object} props - Propriedades do componente
 * @param {(wkt: string) => void} props.onPolygonChange - Callback chamado quando o polígono é alterado
 *
 * @returns {JSX.Element} Componente FeatureGroup com controles de desenho
 */
import React, { useRef } from 'react';
import { FeatureGroup } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import { FeatureGroup as LeafletFeatureGroup } from 'leaflet';
import { geojsonToWKT } from '../utils';

export const DrawHandler = ({ onPolygonChange }: { onPolygonChange: (wkt: string) => void }) => {
  /**
   * Referência para o grupo de features do Leaflet
   * @type {React.RefObject<LeafletFeatureGroup>}
   */
  const featureGroupRef = useRef<LeafletFeatureGroup>(null);

  /**
   * Manipulador de eventos para mudanças no desenho
   * Converte a geometria para WKT e chama o callback
   * @function handleDrawChange
   */
  const handleDrawChange = () => {
    const featureGroup = featureGroupRef.current;
    if (featureGroup) {
      try {
        // Converte o grupo de features para GeoJSON
        const geoJson = featureGroup.toGeoJSON() as GeoJSON.FeatureCollection<GeoJSON.Polygon>;

        // Converte GeoJSON para WKT
        const wkt = geojsonToWKT(geoJson);

        // Notifica a mudança
        onPolygonChange(wkt);
      } catch (error) {
        console.error('Erro ao processar geometria:', error);
      }
    }
  };

  return (
    <FeatureGroup ref={featureGroupRef}>
      <EditControl
        position="topright"
        onCreated={handleDrawChange}
        onEdited={handleDrawChange}
        onDeleted={handleDrawChange}
        draw={{
          polygon: true, // Habilita apenas desenho de polígonos
          polyline: false, // Desabilita linhas
          rectangle: false, // Desabilita retângulos
          circle: false, // Desabilita círculos
          marker: false, // Desabilita marcadores
          circlemarker: false, // Desabilita marcadores circulares
        }}
        edit={{
          remove: true, // Habilita remoção de polígonos
        }}
      />
    </FeatureGroup>
  );
};
