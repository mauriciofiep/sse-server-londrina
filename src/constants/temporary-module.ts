// ===============================================
// FUNCTIONING MODES
// ===============================================

/**
 * Enumeração dos modos de funcionamento para operações temporárias
 * Define como os pontos de iluminação devem operar durante períodos específicos
 *
 * @enum {string}
 * @readonly
 *
 * @example
 * ```typescript
 * import { FunctioningMode } from '~/constants/temporary-module';
 *
 * const mode = FunctioningMode.PROGRAMADA;
 * const needsDimming = mode === FunctioningMode.PROGRAMADA;
 * ```
 */
export enum FunctioningMode {
  /** Modo ligado - mantém iluminação sempre ativa */
  LIGADA = 'L',

  /** Modo desligado - mantém iluminação sempre inativa */
  DESLIGADA = 'D',

  /** Modo programado - permite configuração de dimerização */
  PROGRAMADA = 'P',
}

/**
 * Labels de exibição para cada modo de funcionamento
 * Utilizados em interfaces de usuário e formulários
 *
 * @constant
 */
export const FUNCTIONING_MODE_LABELS = {
  [FunctioningMode.LIGADA]: 'Liga',
  [FunctioningMode.DESLIGADA]: 'Desliga',
  [FunctioningMode.PROGRAMADA]: 'Dimerização',
} as const;

// ===============================================
// HELPER FUNCTIONS
// ===============================================

/**
 * Verifica se o modo de funcionamento é programado
 * Modos programados requerem configuração adicional de períodos de dimerização
 *
 * @param {string} mode - Modo de funcionamento a ser verificado
 * @returns {boolean} True se for modo programado (dimerização)
 *
 * @example
 * ```typescript
 * const needsConfiguration = isProgrammedMode('P'); // true
 * const isSimple = isProgrammedMode('L'); // false
 * ```
 */
export const isProgrammedMode = (mode: string): boolean => mode === FunctioningMode.PROGRAMADA;

// ===============================================
// UI COMPONENTS CONFIGURATION
// ===============================================

/**
 * Opções formatadas para componentes de seleção de modos de funcionamento
 * Utilizado em formulários de configuração de operação temporária
 *
 * @constant
 *
 * @example
 * ```typescript
 * <Select options={FUNCTIONING_MODE_OPTIONS} />
 * ```
 */
export const FUNCTIONING_MODE_OPTIONS = [
  { label: FUNCTIONING_MODE_LABELS[FunctioningMode.LIGADA], value: FunctioningMode.LIGADA },
  { label: FUNCTIONING_MODE_LABELS[FunctioningMode.DESLIGADA], value: FunctioningMode.DESLIGADA },
  { label: FUNCTIONING_MODE_LABELS[FunctioningMode.PROGRAMADA], value: FunctioningMode.PROGRAMADA },
];
