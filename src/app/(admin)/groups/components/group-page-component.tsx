import { startTransition, useCallback, useMemo, useState } from 'react';
import GroupForm from './group-form';

import { CirclePlus, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button, Input } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Group, GroupFormMode } from '~/interfaces/group';
import { useGroupDetail } from '../contexts/group-detail-context';
import { useGroupList } from '../contexts/group-list-context';
import { GroupTreeView } from './group-tree-view';

const filterGroups = (nodes: Group[], filterTerm: string): Group[] => {
  if (!filterTerm.trim()) return nodes;

  const lowerCaseFilter = filterTerm.toLowerCase();
  return nodes.reduce((acc, group) => {
    const isMatch = group.name.toLowerCase().includes(lowerCaseFilter);

    const filteredSubGroups = group.sub_groups ? filterGroups(group.sub_groups, filterTerm) : [];

    if (isMatch || filteredSubGroups.length > 0) {
      acc.push({
        ...group,
        sub_groups: filteredSubGroups,
      });
    }
    return acc;
  }, [] as Group[]);
};

interface GroupPageComponentProps {
  type?: GroupFormMode;
  dataGroup?: Group;
  loading?: boolean;
}

export const GroupPageComponent = ({
  type = GroupFormMode.LIST,
  dataGroup,
  loading = false,
}: GroupPageComponentProps) => {
  const router = useRouter();

  const { groups, version, refresh: refreshGroupList } = useGroupList();
  const { remove } = useGroupDetail();
  const { showError, showSuccess } = useMessageDialog();

  const [filter, setFilter] = useState<string>('');

  const filteredGroups = useMemo(() => {
    return filterGroups(groups, filter);
  }, [groups, filter]);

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

  // Recupera o grupo selecionado para destacar na árvore
  const selectedGroupId = useMemo(() => {
    if (!dataGroup) return undefined;

    switch (type) {
      case GroupFormMode.VIEW:
      case GroupFormMode.EDIT:
        return dataGroup.id;

      case GroupFormMode.CREATE:
        return dataGroup.group_id || undefined;

      case GroupFormMode.LIST:
      default:
        return undefined;
    }
  }, [type, dataGroup]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
      {/* Lado Esquerdo: Árvore de Grupos */}
      <div className="md:col-span-5 lg:col-span-4 2xl:col-span-3">
        <div className="sticky top-0">
          <div className="relative w-full my-2">
            <Input
              id="Filter group"
              placeholder="Pesquisar grupo"
              value={filter}
              onChange={(e) => {
                startTransition(() => {
                  setFilter(e.target.value);
                });
              }}
              className="pr-10"
            />
            {filter && (
              <XCircle
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer"
                onClick={() => setFilter('')}
              />
            )}
          </div>
          <Button type="button" className="w-full mb-4" onClick={handleCreateRoot}>
            <CirclePlus className="mr-2 h-5 w-5" /> Novo Grupo Raiz
          </Button>

          <GroupTreeView
            key={`tree-${version}`}
            groups={filteredGroups}
            version={version}
            selectedGroupId={selectedGroupId}
            onAddChild={handleAddChild}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
            loading={loading}
          />
        </div>
      </div>
      <div className="md:col-span-7 lg:col-span-8 2xl:col-span-9">
        <GroupForm type={type} group={dataGroup} loading={loading} />
      </div>
    </div>
  );
};
