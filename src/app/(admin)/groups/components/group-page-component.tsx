import { CirclePlus } from 'lucide-react';
import React, { startTransition, useCallback } from 'react';
import { Button } from '~/components/ui';
import { Group, GroupFormMode } from '~/interfaces/group';
import { GroupTreeView } from './group-tree-view';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { useGroupList } from '../contexts/group-list-context';
import { useGroupDetail } from '../contexts/group-detail-context';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import GroupForm from './group-form';

interface GroupPageComponentProps {
  type?: GroupFormMode;
  dataGroup?: Group;
}
export const GroupPageComponent = ({
  type = GroupFormMode.LIST,
  dataGroup,
}: GroupPageComponentProps) => {
  const router = useRouter();

  const { groups, version, refresh: refreshGroupList } = useGroupList();
  const { remove } = useGroupDetail();
  const { showError, showSuccess } = useMessageDialog();

  const handleCreateRoot = useCallback(() => {
    router.push(ROUTES.GROUPS_NEW);
  }, [router]);

  // Handlers para as ações da árvore
  const handleAddChild = useCallback(
    (group: Group) => {
      router.push(ROUTES.GROUPS_NEW_SUBGROUP(group.id));
    },
    [router],
  );

  const handleEdit = useCallback(
    (group: Group) => {
      router.push(ROUTES.GROUPS_EDIT(group.id));
    },
    [router],
  );

  const handleDelete = useCallback(
    async (group: Group) => {
      startTransition(async () => {
        const result = await remove(group.id as number);

        if (!result.success) {
          showError('Erro', [result.error ?? 'Erro ao excluir grupo']);
          return;
        }
        await refreshGroupList();
        showSuccess('success', [result.message ?? 'Grupo excluído com sucesso!']);

        router.push(ROUTES.GROUPS);
      });
    },
    [remove, showSuccess, refreshGroupList, router, showError],
  );

  const handleView = useCallback(
    (group: Group) => {
      router.push(ROUTES.GROUPS_SHOW(group.id));
    },
    [router],
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
      {/* Lado Esquerdo: Árvore de Grupos */}
      <div className="md:col-span-5 lg:col-span-4">
        <div className="sticky top-0">
          <Button type="button" className="w-full mb-4" onClick={handleCreateRoot}>
            <CirclePlus className="mr-2 h-5 w-5" /> Novo Grupo Raiz
          </Button>

          <GroupTreeView
            key={`tree-${version}`}
            groups={groups}
            version={version}
            onAddChild={handleAddChild}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
          />
        </div>
      </div>
      <div className="md:col-span-7 lg:col-span-8">
        <GroupForm type={type} group={dataGroup} />
      </div>
    </div>
  );
};
