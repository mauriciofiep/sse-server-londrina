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
import { objectToFormData } from '~/misc/build-object-to-formdata';

export const saveLightingPoint = async (
  point: LightingPoint | undefined,
  values: LightingPointFormData,
): Promise<DefaultResponse<LightingPoint>> => {
  const formData = objectToFormData(values);

  if (point?.id && point.id !== 0) {
    formData.append('_method', 'PUT');
    return await updateLightingPointAction(point.id, formData);
  }

  return await storeLightingPointAction(formData);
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

/**
 * Garante que o componente selecionado (como um módulo ou gateway vinculado)
 * esteja presente na lista de opções, mesmo que a API não o retorne devido a vínculos existentes.
 *
 * Essa função é útil para contornar limitações da API que omite itens já associados
 * a outros recursos, como módulos vinculados a pontos de iluminação.
 *
 * @param options - Lista atual de opções disponíveis no select (ex: módulos remotos).
 * @param selected - Componente atualmente vinculado ao item, que pode não estar presente na lista original.
 * @returns Um novo array de opções com o componente vinculado incluído, caso ele ainda não esteja presente.
 */
export const mergeOptionsWithLinkedComponent = ({
  options,
  selected,
  components,
}: {
  options: DefaultSelectOptions[];
  selected?: ComponentsProps | undefined;
  components: ComponentsProps[];
}): DefaultSelectOptions[] => {
  if (!selected) return options;

  const exists = options.some((opt) => opt.value === String(selected.id));
  if (exists) return options;

  let label: string = '';
  let value: string = '';

  switch (selected.type) {
    case 'luminaire':
      label = selected.monitored!;
      value = String(components.find((item) => item.mac === selected.monitored)?.id);
      break;
    case 'module':
    case 'gateway':
      label = selected.mac;
      value = String(components.find((item) => item.mac === selected.mac)?.id);
      break;
  }

  return [
    ...options,
    {
      label: label,
      value: value,
    },
  ];
};
