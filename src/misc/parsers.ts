// Parser para números opcionais
export const parseOptionalInt = (value: string): number | undefined =>
  value === '' ? undefined : parseInt(value, 10);

// Parser para IDs de rotas
export const parseRouteId = (id: string | string[]): number => {
  if (Array.isArray(id)) {
    return parseInt(id[0], 10);
  }
  return parseInt(id, 10);
};

// Converter valor de filtro
export const convertFilterValue = (val: string, allValue = '0'): string =>
  val === allValue ? '' : val;
