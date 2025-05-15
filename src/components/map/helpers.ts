import * as GeoJSONTypes from 'geojson';
import L, { Layer, PathOptions, LatLng } from 'leaflet';
import { FeatureProperties } from '~/interfaces/geojson-map';

export const styleFeatureGeoJsonMap = (feature?: GeoJSONTypes.Feature): PathOptions => {
  return {
    color: feature?.properties?.luminaire_model_color || 'black',
    weight: 2,
    opacity: 0.8,
    fillColor: feature?.properties?.luminaire_model_color || 'black',
    fillOpacity: 1,
  };
};

export const onEachFeatureGeoJsonMap = (feature: GeoJSONTypes.Feature, layer: Layer) => {
  if (feature.properties && feature.properties.tag) {
    layer.bindPopup(`TAG: ${feature.properties.tag}`);
  }
  layer.on({
    click: () => {
      console.log('Clicou em:', feature);
    },
    // mouseover: (e) => {
    //   // const targetLayer = e.target;
    //   // console.log('target:', targetLayer);
    // },
    // mouseout: (e) => {
    //   const targetLayer = e.target;
    //   if (targetLayer instanceof L.CircleMarker) {
    //     targetLayer.setStyle(styleFeatureGeoJsonMap(feature));
    //   } else {
    //     targetLayer.setStyle(styleFeatureGeoJsonMap(feature));
    //   }
    // },
  });
};

export const pointToLayerGeoJsonMap = (
  feature: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>,
  latlng: LatLng,
): Layer => {
  return L.circleMarker(latlng, {
    radius: 5,
    fillColor: feature.properties.luminaire_model_color,
    color: feature.properties.luminaire_model_color || 'blue',
    weight: 1,
    opacity: 1,
    fillOpacity: 0.8,
  });
};

/**
 * Factory function que cria a função pointToLayer para o GeoJsonMap.
 * Esta função retornada estiliza os pontos de acordo com sua pertença ao grupo atual.
 * @param currentGroupId O ID do grupo atual (opcional). Pontos pertencentes a este grupo serão destacados.
 * @returns Uma função (feature, latlng) => L.Layer para ser usada pelo L.geoJSON.
 */
// export function pointToLayerGeoJsonMapFactory(currentGroupId?: number) {
//   return (
//     feature: GeoJSONTypes.Feature<GeoJSONTypes.Point>, // Usando MyFeatureProperties
//     latlng: LatLng,
//   ): Layer => {
//     const properties = feature.properties;

//     // Verifica se a feature é um ponto que queremos estilizar e se pertence ao grupo atual
//     const isPointLayer = properties?.layer === 'ponto'; // Ajuste 'ponto' se o valor for diferente
//     const isInCurrentGroup = properties?.group === currentGroupId && currentGroupId !== undefined;

//     if (isPointLayer && isInCurrentGroup) {
//       // Estilo para pontos pertencentes ao grupo atual (círculo verde)
//       return L.circleMarker(latlng, {
//         radius: 8, // Raio um pouco maior para destaque
//         fillColor: '#28a745', // Verde
//         color: '#1e7e34', // Verde escuro para a borda
//         weight: 2,
//         opacity: 1,
//         fillOpacity: 0.9,
//       });
//     } else if (isPointLayer) {
//       // Estilo padrão para outros pontos
//       const defaultFillColor = properties?.luminaire_model_color || '#007bff'; // Azul como fallback se não houver cor
//       const defaultBorderColor = '#000000'; // Preto para a borda
//       return L.circleMarker(latlng, {
//         radius: 6, // Raio padrão
//         fillColor: defaultFillColor,
//         color: defaultBorderColor,
//         weight: 1,
//         opacity: 1,
//         fillOpacity: 0.8,
//       });
//     }

//     // Fallback para features que não são 'ponto' ou não devem ser círculos.
//     // Se você tiver outros tipos de geometrias de ponto ou quiser usar L.marker com ícones
//     // para alguns casos, adicione a lógica aqui.
//     // Por enquanto, se não for um 'ponto' que queremos estilizar como círculo,
//     // podemos retornar um marcador padrão ou nada (o que fará o Leaflet não renderizar).
//     // Para este exemplo, vamos retornar um marcador padrão simples se não for um 'ponto' tratado.
//     // Se seu GeoJSON só tem pontos que devem ser círculos, este else pode não ser necessário.
//     return L.marker(latlng); // Ou retorne null se não quiser renderizar nada para outros tipos.
//   };
// }
