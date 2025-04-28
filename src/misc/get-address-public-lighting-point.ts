import { DefaultPublicLightingPoint } from '~/interfaces/public-lighting-point';

export function getPublicLightingPointAddress(point?: DefaultPublicLightingPoint): string {
  if (!point) return '---';

  const publicPlace = point.public_place ?? '';
  const number = point.number ?? '';
  const neighborhood = point.neighborhood ?? '';

  return `${publicPlace} - ${number} - ${neighborhood}`;
}
