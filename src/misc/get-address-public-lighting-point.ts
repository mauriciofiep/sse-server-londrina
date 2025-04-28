import { ModulePublicLightingPoint } from '~/interfaces/modules';

export function getPublicLightingPointAddress(point?: ModulePublicLightingPoint): string {
  if (!point) return '---';

  const publicPlace = point.public_place ?? '';
  const number = point.number ?? '';
  const neighborhood = point.neighborhood ?? '';

  return `${publicPlace} - ${number} - ${neighborhood}`;
}
