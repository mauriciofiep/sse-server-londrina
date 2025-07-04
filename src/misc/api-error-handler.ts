// src/utils/api-validator.ts

export interface ApiResponse {
  success: boolean;
  error?: string;
  data?: unknown;
}

export function validateApiResponses(responses: ApiResponse[], context?: string): void {
  const failed = responses.filter((r) => !r.success);

  if (failed.length > 0) {
    const errorMessages = failed.map((res) => res.error || 'Erro desconhecido');

    const errorContext = context ? `${context}: ` : '';
    throw new Error(`${errorContext}${errorMessages.join(', ')}`);
  }
}
