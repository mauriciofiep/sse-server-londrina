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
