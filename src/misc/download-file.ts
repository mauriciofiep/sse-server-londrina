/**
 * Realiza o download de um arquivo a partir de um endpoint da API.
 *
 * Esta função envia uma requisição GET para a rota `/api/export`, passando os
 * parâmetros de endpoint e tipo de conteúdo.
 * O arquivo retornado é convertido em `Blob`, e em seguida é criado um link
 * temporário para iniciar o download no navegador.
 *
 * @param {string} endpoint - Caminho da API que será usado como parâmetro para o
 * download do arquivo.
 * Exemplo: `'/relatorios/usuarios'`
 *
 * @param {DownloadOptions} [options] - Opções adicionais para personalizar o
 * comportamento do download.
 * @param {string} [options.filename] - Nome do arquivo que será usado no
 * download. Caso não informado, será usado o nome sugerido pelo servidor
 * ou um nome gerado a partir do endpoint.
 * @param {keyof typeof CONTENT_TYPES} [options.type='xlsx'] - Tipo do conteúdo
 * esperado no retorno. Deve ser uma das chaves definidas em `CONTENT_TYPES`
 * na pasta configs.
 * @param {(error: Error) => void} [options.onError] - Callback chamado em caso de
 * erro. Se não informado, o erro será lançado.
 *
 * @returns {Promise<void>} - Promessa resolvida quando o download for iniciado
 * com sucesso.
 *
 * @example
 * await downloadFile('/relatorios/clientes', {
 *   filename: 'clientes.xlsx',
 *   type: 'xlsx',
 *   onError: (err) => console.error('Erro ao baixar:', err),
 * });
 */

import { CONTENT_TYPES } from '~/configs/CONTENT_TYPES';

interface DownloadOptions {
  filename?: string;
  type?: keyof typeof CONTENT_TYPES;
  onError?: (error: Error) => void;
}

export const downloadFile = async (endpoint: string, options?: DownloadOptions): Promise<void> => {
  try {
    const { filename, type = 'xlsx' } = options || {};

    const queryParams = new URLSearchParams({
      endpoint: encodeURIComponent(endpoint),
      type,
      ...(filename && { filename: encodeURIComponent(filename) }),
    });

    const response = await fetch(`/api/export?${queryParams}`, {
      method: 'GET',
      headers: {
        Accept: CONTENT_TYPES[type],
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || `Erro ${response.status}: ${response.statusText}`);
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get('Content-Disposition');
    const suggestedFilename = contentDisposition?.match(/filename="?(.+?)"?$/)?.[1];

    const finalFilename =
      filename ||
      suggestedFilename ||
      `${endpoint.split('/').filter(Boolean).pop() || 'export'}.${type}`;

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = finalFilename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    // Limpeza assíncrona para evitar problemas no Safari
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 100);
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Erro desconhecido durante o download');
    console.error('[downloadFile] Falha:', error);

    if (options?.onError) {
      options.onError(error);
    } else {
      throw error;
    }
  }
};
