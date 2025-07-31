/**
 * Enumeração dos possíveis status de ativação no sistema
 *
 * @enum {number}
 * @readonly
 *
 * @example
 * ```typescript
 * import { Status } from '~/constants/status';
 *
 * const userStatus = Status.ACTIVE;
 * const isUserActive = userStatus === Status.ACTIVE;
 * ```
 */
export enum Status {
  /** Status inativo - valor numérico 0 */
  INACTIVE = '0',

  /** Status ativo - valor numérico 1 */
  ACTIVE = '1',
}

/**
 * Labels de exibição para cada tipo de status
 * Utilizados em interfaces de usuário, relatórios e filtros
 *
 * @constant
 */
export const STATUS_TYPE_LABELS = {
  [Status.ACTIVE]: 'Ativo',
  [Status.INACTIVE]: 'Inativo',
} as const;

export const STATUS_TYPE_OPTIONS = [
  { label: STATUS_TYPE_LABELS[Status.ACTIVE], value: Status.ACTIVE },
  { label: STATUS_TYPE_LABELS[Status.INACTIVE], value: Status.INACTIVE },
];

/**
 * Configuração de badges para o componente BadgeCase
 * Define labels e variantes visuais para cada tipo de status
 *
 * @constant
 *
 * @example
 * ```typescript
 * <BadgeCase
 *   value={item.status}
 *   cases={STATUS_BADGE_CASES}
 * />
 * ```
 */
export const STATUS_BADGE_CASES = {
  [Status.ACTIVE]: {
    label: STATUS_TYPE_LABELS[Status.ACTIVE],
    variant: 'primary',
  },
  [Status.INACTIVE]: {
    label: STATUS_TYPE_LABELS[Status.INACTIVE],
    variant: 'danger',
  },
} as const;
