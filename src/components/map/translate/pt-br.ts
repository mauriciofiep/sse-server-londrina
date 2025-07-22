import L from 'leaflet';

interface WindowWithLeafletPlugins extends Window {
  L?: typeof L & {
    Control?: typeof L.Control & {
      Geocoder?: {
        prototype: {
          options: {
            placeholder?: string;
            errorMessage?: string;
          };
        };
      };
      Fullscreen?: {
        prototype: {
          options: {
            title?: {
              false?: string;
              true?: string;
            };
          };
        };
      };
      MiniMap?: {
        prototype: {
          options: {
            toggleDisplay?: boolean;
            strings?: {
              hideText?: string;
              showText?: string;
            };
          };
        };
      };
    };
  };
}

interface DrawLocalPartial {
  draw?: {
    toolbar?: {
      actions?: {
        title?: string;
        text?: string;
      };
      finish?: {
        title?: string;
        text?: string;
      };
      undo?: {
        title?: string;
        text?: string;
      };
      buttons?: {
        polyline?: string;
        polygon?: string;
        rectangle?: string;
        circle?: string;
        marker?: string;
        circlemarker?: string;
      };
    };
    handlers?: {
      circle?: {
        tooltip?: {
          start?: string;
        };
        radius?: string;
      };
      circlemarker?: {
        tooltip?: {
          start?: string;
        };
      };
      marker?: {
        tooltip?: {
          start?: string;
        };
      };
      polygon?: {
        tooltip?: {
          start?: string;
          cont?: string;
          end?: string;
        };
      };
      polyline?: {
        error?: string;
        tooltip?: {
          start?: string;
          cont?: string;
          end?: string;
        };
      };
      rectangle?: {
        tooltip?: {
          start?: string;
        };
      };
      simpleshape?: {
        tooltip?: {
          end?: string;
        };
      };
    };
  };
  edit?: {
    toolbar?: {
      actions?: {
        save?: {
          title?: string;
          text?: string;
        };
        cancel?: {
          title?: string;
          text?: string;
        };
        clearAll?: {
          title?: string;
          text?: string;
        };
      };
      buttons?: {
        edit?: string;
        editDisabled?: string;
        remove?: string;
        removeDisabled?: string;
      };
    };
    handlers?: {
      edit?: {
        tooltip?: {
          text?: string;
          subtext?: string;
        };
      };
      remove?: {
        tooltip?: {
          text?: string;
        };
      };
    };
  };
}

export async function translateDrawPtBr() {
  if (typeof window === 'undefined') return;
  await import('leaflet-draw');

  // Forçar tradução dos controles básicos do Leaflet
  const originalZoomControl = L.Control.Zoom;
  L.Control.Zoom = originalZoomControl.extend({
    options: {
      zoomInTitle: 'Aumentar zoom',
      zoomOutTitle: 'Diminuir zoom',
    },
  });

  // Sobrescrever protótipos para garantir tradução
  if (L.Control.Zoom.prototype.options) {
    L.Control.Zoom.prototype.options.zoomInTitle = 'Aumentar zoom';
    L.Control.Zoom.prototype.options.zoomOutTitle = 'Diminuir zoom';
  }

  // Tradução do controle de escala
  L.Control.Scale.prototype.options.metric = true;
  L.Control.Scale.prototype.options.imperial = false;

  // Tradução de atribuição personalizada
  L.Control.Attribution.prototype.options.prefix =
    'Desenvolvido com <a href="https://leafletjs.com" title="A JavaScript library for interactive maps">Leaflet</a>';

  // Tradução para outros plugins comuns (se instalados)
  const windowWithPlugins = window as WindowWithLeafletPlugins;

  if (windowWithPlugins.L?.Control?.Geocoder) {
    windowWithPlugins.L.Control.Geocoder.prototype.options = {
      ...windowWithPlugins.L.Control.Geocoder.prototype.options,
      placeholder: 'Buscar endereço...',
      errorMessage: 'Nenhum resultado encontrado',
    };
  }

  // Tradução para FullScreen plugin (se instalado)
  if (windowWithPlugins.L?.Control?.Fullscreen) {
    windowWithPlugins.L.Control.Fullscreen.prototype.options = {
      ...windowWithPlugins.L.Control.Fullscreen.prototype.options,
      title: {
        false: 'Entrar em tela cheia',
        true: 'Sair da tela cheia',
      },
    };
  }

  // Tradução para MiniMap plugin (se instalado)
  if (windowWithPlugins.L?.Control?.MiniMap) {
    windowWithPlugins.L.Control.MiniMap.prototype.options = {
      ...windowWithPlugins.L.Control.MiniMap.prototype.options,
      toggleDisplay: true,
      strings: {
        hideText: 'Ocultar mini mapa',
        showText: 'Mostrar mini mapa',
      },
    };
  }

  // Tradução para português do Leaflet Draw
  const drawLocal = L.drawLocal as unknown as DrawLocalPartial;

  drawLocal.draw = drawLocal.draw || {};
  drawLocal.draw.toolbar = drawLocal.draw.toolbar || {};
  drawLocal.draw.toolbar.actions = {
    title: 'Cancelar desenho',
    text: 'Cancelar',
  };
  drawLocal.draw.toolbar.finish = {
    title: 'Finalizar desenho',
    text: 'Finalizar',
  };
  drawLocal.draw.toolbar.undo = {
    title: 'Apagar último ponto',
    text: 'Apagar último ponto',
  };
  drawLocal.draw.toolbar.buttons = {
    polyline: 'Desenhar uma linha',
    polygon: 'Desenhar um polígono',
    rectangle: 'Desenhar um retângulo',
    circle: 'Desenhar um círculo',
    marker: 'Adicionar um marcador',
    circlemarker: 'Adicionar um marcador circular',
  };

  drawLocal.draw.handlers = drawLocal.draw.handlers || {};
  drawLocal.draw.handlers.circle = drawLocal.draw.handlers.circle || {};
  drawLocal.draw.handlers.circle.tooltip = {
    start: 'Clique e arraste para desenhar o círculo.',
  };
  drawLocal.draw.handlers.circle.radius = 'Raio';

  drawLocal.draw.handlers.circlemarker = drawLocal.draw.handlers.circlemarker || {};
  drawLocal.draw.handlers.circlemarker.tooltip = {
    start: 'Clique no mapa para adicionar o marcador circular.',
  };

  drawLocal.draw.handlers.marker = drawLocal.draw.handlers.marker || {};
  drawLocal.draw.handlers.marker.tooltip = {
    start: 'Clique no mapa para adicionar o marcador.',
  };

  drawLocal.draw.handlers.polygon = drawLocal.draw.handlers.polygon || {};
  drawLocal.draw.handlers.polygon.tooltip = {
    start: 'Clique para começar a desenhar o polígono.',
    cont: 'Clique para continuar desenhando o polígono.',
    end: 'Clique no primeiro ponto para fechar o polígono.',
  };

  drawLocal.draw.handlers.polyline = drawLocal.draw.handlers.polyline || {};
  drawLocal.draw.handlers.polyline.error =
    '<strong>Erro:</strong> os limites do polígono não podem se cruzar!';
  drawLocal.draw.handlers.polyline.tooltip = {
    start: 'Clique para começar a desenhar a linha.',
    cont: 'Clique para continuar desenhando a linha.',
    end: 'Clique duas vezes para finalizar a linha.',
  };

  drawLocal.draw.handlers.rectangle = drawLocal.draw.handlers.rectangle || {};
  drawLocal.draw.handlers.rectangle.tooltip = {
    start: 'Clique e arraste para desenhar o retângulo.',
  };

  drawLocal.draw.handlers.simpleshape = drawLocal.draw.handlers.simpleshape || {};
  drawLocal.draw.handlers.simpleshape.tooltip = {
    end: 'Solte o mouse para finalizar o desenho.',
  };

  drawLocal.edit = drawLocal.edit || {};
  drawLocal.edit.toolbar = drawLocal.edit.toolbar || {};
  drawLocal.edit.toolbar.actions = {
    save: {
      title: 'Salvar alterações',
      text: 'Salvar',
    },
    cancel: {
      title: 'Cancelar edição, descartar alterações',
      text: 'Cancelar',
    },
    clearAll: {
      title: 'Limpar todas as camadas',
      text: 'Limpar tudo',
    },
  };
  drawLocal.edit.toolbar.buttons = {
    edit: 'Editar camadas',
    editDisabled: 'Nenhuma camada para editar',
    remove: 'Remover camadas',
    removeDisabled: 'Nenhuma camada para remover',
  };

  drawLocal.edit.handlers = drawLocal.edit.handlers || {};
  drawLocal.edit.handlers.edit = drawLocal.edit.handlers.edit || {};
  drawLocal.edit.handlers.edit.tooltip = {
    text: 'Arraste os pontos para editar a camada.',
    subtext: 'Clique cancelar para desfazer as alterações.',
  };

  drawLocal.edit.handlers.remove = drawLocal.edit.handlers.remove || {};
  drawLocal.edit.handlers.remove.tooltip = {
    text: 'Clique nas camadas para removê-las.',
  };
}

// Função para aplicar tradução diretamente nos controles do mapa
export function applyMapTranslation(map: L.Map | null) {
  if (!map) return;

  // Buscar e traduzir controles de zoom no DOM
  setTimeout(() => {
    const zoomInBtn = document.querySelector('.leaflet-control-zoom-in');
    const zoomOutBtn = document.querySelector('.leaflet-control-zoom-out');
    const fullscreenBtn = document.querySelector('.leaflet-control-fullscreen a');
    const layersBtn = document.querySelector('.leaflet-control-layers-toggle');

    if (zoomInBtn) {
      zoomInBtn.setAttribute('title', 'Aumentar zoom');
    }
    if (zoomOutBtn) {
      zoomOutBtn.setAttribute('title', 'Diminuir zoom');
    }
    if (fullscreenBtn) {
      fullscreenBtn.setAttribute('title', 'Tela cheia');
    }
    if (layersBtn) {
      layersBtn.setAttribute('title', 'Camadas');
    }

    // Traduzir mensagens de erro de geolocalização se existirem
    const geoErrorMessages = document.querySelectorAll('.leaflet-popup-content');
    geoErrorMessages.forEach((msg) => {
      const text = msg.textContent;
      if (text?.includes('Unable to get your location')) {
        msg.textContent = 'Não foi possível obter sua localização';
      }
      if (text?.includes('Location access denied')) {
        msg.textContent = 'Acesso à localização negado';
      }
      if (text?.includes('Location unavailable')) {
        msg.textContent = 'Localização indisponível';
      }
    });
  }, 100);
}
