import { DefaultResponse } from '~/interfaces/api.d';

interface PaginatedParams {
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

type PaginatedApiFunction<T, P extends PaginatedParams = PaginatedParams> = (
  params?: P,
) => Promise<DefaultResponse<T[]>>;

interface FetchAllPaginatedOptions {
  maxPerPage?: number;
  maxPages?: number;
  initialParams?: Record<string, unknown>;
}

export async function fetchAllPaginated<T, P extends PaginatedParams = PaginatedParams>(
  apiFunction: PaginatedApiFunction<T, P>,
  options: FetchAllPaginatedOptions = {},
): Promise<T[]> {
  const { maxPerPage = 1000, maxPages = 100, initialParams = {} } = options;

  let allItems: T[] = [];
  let currentPage = 1;
  let hasMorePages = true;

  while (hasMorePages && currentPage <= maxPages) {
    try {
      const params = {
        ...initialParams,
        page: currentPage,
        per_page: maxPerPage,
      } as P;

      const response = await apiFunction(params);

      // Verificar se a resposta foi bem-sucedida e tem dados
      if (
        !response.success ||
        !response.data ||
        !Array.isArray(response.data) ||
        response.data.length === 0
      ) {
        if (!response.success) {
          console.warn(`Erro na página ${currentPage}:`, response.message || response.error);
        }
        break;
      }

      allItems = [...allItems, ...response.data];

      // Verificar se há mais páginas
      if (response.meta) {
        // Usar meta.last_page para determinar se há mais páginas
        hasMorePages = currentPage < response.meta.last_page;
        currentPage++;
      } else if (response.links) {
        // Usar links.next como fallback
        hasMorePages = response.links.next !== null;
        currentPage++;
      } else {
        // Fallback final: se retornou menos que o solicitado, é a última página
        hasMorePages = response.data.length === maxPerPage;
        currentPage++;
      }

      // Proteção adicional: se retornou menos itens que o solicitado
      if (response.data.length < maxPerPage) {
        hasMorePages = false;
      }
    } catch (error) {
      console.error(`Erro ao buscar página ${currentPage}:`, error);
      break;
    }
  }

  if (currentPage > maxPages) {
    console.warn(
      `Atingido o limite máximo de ${maxPages} páginas. Pode haver mais registros disponíveis.`,
    );
  }

  return allItems;
}
