/**
 * Constrói um array de objetos no formato `{ value: string, label: string }` a partir de um array de itens.
 * Esta função é útil para construir opções de select, como aquelas usadas em dropdowns ou menus de seleção.
 *
 * @template T - Tipo dos itens no array `items`.
 *
 * @param {Object} params - Parâmetros para construir as opções.
 * @param {T[]} params.items - Array de itens a ser mapeado. Cada item deve possuir as propriedades indicadas por `valueKey` e `labelKey`.
 * @param {keyof T} params.valueKey - A chave do objeto `items` que será usada para o valor de cada opção no formato `{ value: string }`.
 * @param {keyof T} params.labelKey - A chave do objeto `items` que será usada para o rótulo de cada opção no formato `{ label: string }`.
 * @param {string} [params.defaultValue='0'] - Valor padrão a ser incluído como a primeira opção, com o valor `defaultValue`. O valor padrão é `'0'`.
 * @param {string} [params.defaultLabel='Todos'] - Rótulo padrão a ser incluído como a primeira opção. O valor padrão é `'Todos'`.
 * @param {keyof T} [params.childrenKey] - Chave opcional no objeto `item` que contém um array de sub-itens (filhos) do tipo `T`.
 * Se fornecida, a função processará os itens de forma recursiva.
 *
 * @returns {{ value: string, label: string }[]} Array de objetos no formato `{ value, label }`, incluindo uma opção padrão no início do array.
 *
 * @example
 * const luminaires = [
 *   { id: 1, model: 'Luminária A' },
 *   { id: 2, model: 'Luminária B' }
 * ];
 *
 * const selectOptions = buildSelectOptions({
 *   items: luminaires,
 *   valueKey: 'id',
 *   labelKey: 'model',
 * });
 *
 * console.log(selectOptions);
 * // Saída esperada:
 * // [
 * //   { value: '0', label: 'Todos' },
 * //   { value: '1', label: 'Luminária A' },
 * //   { value: '2', label: 'Luminária B' }
 * // ]
 *
 * @example
 * const selectOptionsWithCustomDefaults = buildSelectOptions({
 *   items: luminaires,
 *   valueKey: 'id',
 *   labelKey: 'model',
 *   defaultValue: '999',
 *   defaultLabel: 'Selecione uma luminária',
 * });
 *
 * console.log(selectOptionsWithCustomDefaults);
 * // Saída esperada:
 * // [
 * //   { value: '999', label: 'Selecione uma luminária' },
 * //   { value: '1', label: 'Luminária A' },
 * //   { value: '2', label: 'Luminária B' }
 * // ]
 */

interface BuildSelectOptionsParams<T> {
  items: T[];
  valueKey: keyof T;
  labelKey: keyof T;
  defaultValue?: string;
  defaultLabel?: string;
  childrenKey?: keyof T;
  includeDefaultOption?: boolean;
  _isRecursiveCall?: boolean;
  showHierarchy?: boolean;
  hierarchyPrefix?: string;
  hierarchyChar?: string;
  _currentDepth?: number;
}
export const buildSelectOptions = <T>({
  items = [],
  valueKey,
  labelKey,
  defaultValue = '0',
  defaultLabel = 'Todos',
  childrenKey,
  includeDefaultOption = true,
  _isRecursiveCall = false,
  showHierarchy = false,
  hierarchyPrefix = '\u00A0\u00A0\u00A0',
  hierarchyChar = '└─ ',
  _currentDepth = 0,
}: BuildSelectOptionsParams<T>): { value: string; label: string }[] => {
  const options: { value: string; label: string }[] = [];

  if (!_isRecursiveCall && includeDefaultOption) {
    options.push({ value: defaultValue, label: defaultLabel });
  }

  items.map((item) => {
    let label = String(item[labelKey]);

    if (showHierarchy && _currentDepth > 0) {
      const indent = hierarchyPrefix.repeat(_currentDepth);
      label = `${indent}${hierarchyChar}${label}`;
    }

    options.push({
      value: String(item[valueKey]),
      label: label,
    });

    if (childrenKey && item[childrenKey] && Array.isArray(item[childrenKey])) {
      const subItems = item[childrenKey] as T[];

      if (subItems.length > 0) {
        const subOptions = buildSelectOptions<T>({
          items: subItems,
          valueKey,
          labelKey,
          childrenKey,
          defaultValue,
          defaultLabel,
          includeDefaultOption: false,
          _isRecursiveCall: true,
          showHierarchy,
          hierarchyPrefix,
          hierarchyChar,
          _currentDepth: _currentDepth + 1,
        });
        options.push(...subOptions);
      }
    }
  });

  return options;
};
