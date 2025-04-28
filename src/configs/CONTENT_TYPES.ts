/**
 * Mapeamento dos tipos de conteúdo (MIME types) suportados para exportação de
 * arquivos.
 *
 * Este objeto é utilizado para definir o valor do cabeçalho `Accept` nas
 * requisições de download,
 * indicando o tipo de arquivo que a aplicação espera receber da API.
 *
 * Atualmente, apenas o formato `.xlsx` (Excel Open XML Spreadsheet) está
 * suportado.
 *
 * @example
 * fetch('/api/export', {
 *   headers: {
 *     Accept: CONTENT_TYPES.xlsx,
 *   }
 * });
 */

export const CONTENT_TYPES = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
} as const;
