export enum ModuleStatus {
  INACTIVE = 0,
  ACTIVE = 1,
}

export const MODULE_STATUS_LABELS = {
  [ModuleStatus.ACTIVE]: 'Ativo',
  [ModuleStatus.INACTIVE]: 'Inativo',
} as const;

export const MODULE_STATUS_BADGE_CASES = {
  [ModuleStatus.ACTIVE]: {
    label: MODULE_STATUS_LABELS[ModuleStatus.ACTIVE],
    variant: 'success',
  },
  [ModuleStatus.INACTIVE]: {
    label: MODULE_STATUS_LABELS[ModuleStatus.INACTIVE],
    variant: 'danger',
  },
} as const;

export enum ConsumptionStatus {
  CLOSED = 0,
  OPEN = 1,
}

export const CONSUMPTION_STATUS_LABELS = {
  [ConsumptionStatus.OPEN]: 'Aberto',
  [ConsumptionStatus.CLOSED]: 'Fechado',
} as const;

export const CONSUMPTION_STATUS_BADGE_CASES = {
  [ConsumptionStatus.OPEN]: {
    label: CONSUMPTION_STATUS_LABELS[ConsumptionStatus.OPEN],
    variant: 'info',
  },
  [ConsumptionStatus.CLOSED]: {
    label: CONSUMPTION_STATUS_LABELS[ConsumptionStatus.CLOSED],
    variant: 'secondary',
  },
} as const;

// Meses para filtros de consumo
export const MONTHS = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
] as const;

// Opções de status do filtro (incluindo "Todos")
export const MODULE_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: ModuleStatus.ACTIVE.toString(), label: MODULE_STATUS_LABELS[ModuleStatus.ACTIVE] },
  { value: ModuleStatus.INACTIVE.toString(), label: MODULE_STATUS_LABELS[ModuleStatus.INACTIVE] },
] as const;

// Valor padrão do filtro de status (todos)
export const MODULE_STATUS_FILTER_ALL = 'all' as const;

// Função para gerar opções de anos para o filtro
export function generateYearOptions(yearsBack: number = 10) {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: yearsBack + 1 }, (_, i) => {
    const year = currentYear - i;
    return { value: year.toString(), label: year.toString() };
  });
}
