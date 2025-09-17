import { Group } from '~/interfaces/group';

/**
 * Encontra o caminho hierárquico completo até um grupo específico na árvore.
 *
 * Esta função percorre recursivamente uma estrutura hierárquica de grupos
 * para encontrar um grupo específico pelo seu ID e retorna o caminho completo
 * desde a raiz até esse grupo.
 *
 * @param groups - Array de grupos raiz para pesquisar
 * @param targetId - ID do grupo que se deseja encontrar
 * @param path - Caminho atual sendo construído (usado na recursão)
 *
 * @returns Array de strings com os IDs representando o caminho completo,
 *          ou null se o grupo não for encontrado
 *
 * @example
 * // Estrutura: Grupo 1 -> Grupo 2 -> Grupo 3
 * const groups = [
 *   {
 *     id: 1,
 *     name: "Grupo Raiz",
 *     sub_groups: [
 *       {
 *         id: 2,
 *         name: "Subgrupo A",
 *         sub_groups: [
 *           {
 *             id: 3,
 *             name: "Subgrupo B",
 *             sub_groups: []
 *           }
 *         ]
 *       }
 *     ]
 *   }
 * ];
 *
 * findGroupPath(groups, 3); // Retorna: ["1", "2", "3"]
 * findGroupPath(groups, 2); // Retorna: ["1", "2"]
 * findGroupPath(groups, 1); // Retorna: ["1"]
 * findGroupPath(groups, 99); // Retorna: null
 *
 * @remarks
 * - A função usa busca em profundidade (DFS) para percorrer a árvore
 * - Os IDs são convertidos para string para compatibilidade com components de UI
 * - O parâmetro `path` é usado internamente para recursão e normalmente não deve ser fornecido
 * - A função é otimizada para parar na primeira ocorrência do grupo encontrado
 *
 * @see GroupTreeView - Componente que utiliza esta função para expansão automática do accordion
 */
export const findGroupPath = (
  groups: Group[],
  targetId: number,
  path: string[] = [],
): string[] | null => {
  for (const group of groups) {
    // Constrói o caminho atual incluindo o grupo sendo analisado
    const currentPath = [...path, group.id.toString()];

    // Se encontrou o grupo alvo, retorna o caminho completo
    if (group.id === targetId) {
      return currentPath;
    }

    // Se o grupo tem subgrupos, pesquisa recursivamente
    if (group.sub_groups && group.sub_groups.length > 0) {
      const subPath = findGroupPath(group.sub_groups, targetId, currentPath);
      if (subPath) {
        return subPath;
      }
    }
  }

  // Grupo não encontrado neste nível
  return null;
};
