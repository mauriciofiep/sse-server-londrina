/**
 * Escapa caracteres especiais para uso seguro em XML.
 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Gera XML de parâmetros de visualização (ViewParams) no formato exigido pelo GeoServer.
 *
 * Converte um objeto de parâmetros simples (string, number, boolean) em uma string XML
 * formatada para uso em requisições WMS/WFS com ViewParams no GeoServer.
 *
 * Valores `null`, `undefined` ou string vazia são ignorados.
 * Valores complexos (objetos, arrays) não são suportados e serão convertidos para string via `toString()`.
 *
 * @param params Objeto contendo os parâmetros de visualização
 * @returns String XML formatada com os parâmetros
 */
export function generateViewParamsXML(
  params: Record<string, string | number | boolean | null | undefined | unknown>,
): string {
  let xml = '<VP><PS>';

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      const escapedValue = escapeXml(String(value));
      xml += `<P n="${escapeXml(key)}">${escapedValue}</P>`;
    }
  });

  xml += '</PS></VP>';

  return xml;
}
