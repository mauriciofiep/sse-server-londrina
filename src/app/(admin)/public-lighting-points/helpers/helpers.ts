import {
  addComponentToPoint,
  storeLightingPointAction,
  updateComponentToPoint,
  updateLightingPointAction,
} from '~/app/actions/public-lighting-points';
import { DefaultResponse } from '~/interfaces/api';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import {
  ComponentModalFormData,
  ComponentsProps,
  CustomError,
  LightingPoint,
  LightingPointFormData,
} from '~/interfaces/public-lighting-point';

export const saveLightingPoint = async (
  point: LightingPoint | undefined,
  values: LightingPointFormData,
): Promise<DefaultResponse<LightingPoint>> => {
  if (point?.id && point.id !== 0) {
    console.log('Updating existing lighting point', point);
    return await updateLightingPointAction(point.id, values);
  }

  console.log('Creating new lighting point');
  return await storeLightingPointAction(values);
};

export const saveComponentLightingPoint = async (
  mode: 'create' | 'update' | 'view',
  point: LightingPoint,
  values: ComponentModalFormData,
): Promise<DefaultResponse<ComponentModalFormData>> => {
  if (mode === 'update') {
    console.log('Updating existing lighting point', values);
    return await updateComponentToPoint(point.id, values);
  }

  console.log('Creating new lighting point');
  return await addComponentToPoint(point.id, values);
};

// export function getRegisteredComponentOptions(
//   components: ComponentsProps[] = [],
//   type: string,
//   labelKey: keyof ComponentsProps,
// ): DefaultSelectOptions[] {
//   return components
//     .filter((c) => c.type === type)
//     .map((c) => ({
//       label: String(c[labelKey] ?? ''), // Garante que sempre será string
//       value: String(c.id ?? ''),
//     }));
// }

export function getRegisteredComponentOptions(
  components: ComponentsProps[] = [],
  type: string,
  labelKey: keyof ComponentsProps,
  excludeLabelValues: (string | number)[] = [],
): DefaultSelectOptions[] {
  let filtered = components.filter((c) => c.type === type);

  // Exclui itens cujo labelKey está em excludeLabelValues
  if (excludeLabelValues.length > 0) {
    filtered = filtered.filter((c) => !excludeLabelValues.includes(String(c[labelKey] ?? '')));
  }

  return filtered.map((c) => ({
    label: String(c[labelKey] ?? ''),
    value: String(c.id ?? ''),
  }));
}

// Type guard para verificar se é um CustomError
export const isCustomError = (error: unknown): error is CustomError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'errors' in error &&
    Array.isArray((error as CustomError).errors)
  );
};
