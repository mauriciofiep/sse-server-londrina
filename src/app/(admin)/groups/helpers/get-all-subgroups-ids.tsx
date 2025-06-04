import { Group } from '~/interfaces/group';

// Colocada fora do componente ou em useCallback
export const getAllSubgroupIDs = (groupNode: Group | null | undefined): Set<number> => {
  const subgroupIDs = new Set<number>();
  if (!groupNode || !groupNode.sub_groups) {
    // Adicionada verificação para groupNode nulo/undefined
    return subgroupIDs;
  }

  const queue: Group[] = [...groupNode.sub_groups]; // Assumindo que sub_groups é sempre um array

  while (queue.length > 0) {
    const currentSubgroup = queue.shift();
    if (currentSubgroup) {
      subgroupIDs.add(currentSubgroup.id as number);
      if (currentSubgroup.sub_groups && currentSubgroup.sub_groups.length > 0) {
        queue.push(...currentSubgroup.sub_groups);
      }
    }
  }
  return subgroupIDs;
};
