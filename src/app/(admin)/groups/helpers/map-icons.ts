import L from 'leaflet';

export const BELONGS_TO_OTHER_GROUPS_SVG = `
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="none" stroke="#ff0000" stroke-width="2"/>
    <line x1="8" y1="8" x2="16" y2="16" stroke="#ff0000" stroke-width="2" stroke-linecap="round"/>
    <line x1="16" y1="8" x2="8" y2="16" stroke="#ff0000" stroke-width="2" stroke-linecap="round"/>
  </svg>
`;

export const BELONGS_TO_OTHER_GROUPS = L.divIcon({
  className: 'red-circle-x-icon',
  html: BELONGS_TO_OTHER_GROUPS_SVG,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});
