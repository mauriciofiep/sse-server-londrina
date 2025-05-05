import { LeafletIconOptions } from '~/interfaces/map';

export const ALERT_ICON_OPTIONS: LeafletIconOptions = {
  iconUrl: '/leaflet/images/alert/alert-lamp.png',
  iconRetinaUrl: '/leaflet/images/alert/alert-lamp-2x.png',
  shadowUrl: '/leaflet/images/street-lamp/street-lamp-shadow.png',
  iconSize: [32, 32],
  shadowSize: [32, 32],
  iconAnchor: [16, 32],
  shadowAnchor: [5, 32],
  popupAnchor: [-3, -76],
};

export const STREET_LAMP_ICON_OPTIONS: LeafletIconOptions = {
  iconUrl: '/leaflet/images/street-lamp/street-lamp.png',
  iconRetinaUrl: '/leaflet/images/street-lamp/street-lamp-2x.png',
  shadowUrl: '/leaflet/images/street-lamp/street-lamp-shadow.png',
  iconSize: [32, 32],
  shadowSize: [32, 32],
  iconAnchor: [16, 32],
  shadowAnchor: [5, 32],
  popupAnchor: [-3, -76],
};
