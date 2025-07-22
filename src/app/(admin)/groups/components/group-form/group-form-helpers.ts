// group-form-helpers.ts
import { Group, GroupListPoint } from '~/interfaces/group';

/**
 * Extrai os pontos de iluminação pública do grupo inicial,
 * filtrando apenas os pontos que pertencem ao grupo informado.
 *
 * @param group - O grupo de onde extrair os pontos.
 * @returns Lista de pontos (id e tag) pertencentes ao grupo.
 */
export const extractInitialPoints = (group?: Group): GroupListPoint[] => {
  if (!group) return [];
  return (
    group.public_lighting_points
      ?.filter((point) => point.group_id === group.id)
      .map(({ id, tag }) => ({ id, tag }))
      .filter((point) => point.id) ?? []
  );
};
