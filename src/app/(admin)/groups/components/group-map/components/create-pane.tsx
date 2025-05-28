'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Componente que cria um pane personalizado no mapa Leaflet chamado "circlePane".
 *
 * Esse pane pode ser utilizado para renderizar camadas com z-index específico,
 * útil, por exemplo, para círculos que devem estar abaixo de marcadores.
 *
 * @component
 * @param {Object} props - Propriedades do componente.
 * @param {() => void} [props.onReady] - Callback opcional executado após o pane ser criado.
 * @returns {null} Não renderiza nenhum elemento visual.
 */
export function CreatePane({ onReady }: { onReady?: () => void }) {
  const map = useMap();

  useEffect(() => {
    if (map && !map.getPane('circlePane')) {
      const pane = map.createPane('circlePane');
      if (pane) {
        pane.style.zIndex = '399';
      }
    }
    if (onReady) onReady();
  }, [map, onReady]);

  return null;
}
