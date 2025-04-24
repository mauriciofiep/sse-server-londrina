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

    const response = await fetch(`/api/export-file?${queryParams}`, {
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

export type DownloadContentType = keyof typeof CONTENT_TYPES;
