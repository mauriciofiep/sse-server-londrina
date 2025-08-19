'use client';

import React, { useCallback, useState } from 'react';

import { Accordion } from '~/components/ui/accordion';
import { Skeleton } from '~/components/ui/skeleton';
import { Group } from '~/interfaces/group';
import { GroupNode } from './group-node';

interface GroupTreeViewProps {
  groups: Group[];
  version: number;
  loading?: boolean;
  onAddChild: (group: Group) => void;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onView: (group: Group) => void;
}

export const GroupTreeView: React.FC<GroupTreeViewProps> = ({
  groups,
  version,
  loading = false,
  onAddChild,
  onEdit,
  onDelete,
  onView,
}) => {
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([]);

  // Memoize handlers para evitar re-renderizações desnecessárias
  const handleAddChild = useCallback(onAddChild, [onAddChild]);
  const handleEdit = useCallback(onEdit, [onEdit]);
  const handleDelete = useCallback(onDelete, [onDelete]);
  const handleView = useCallback(onView, [onView]);

  if (!groups || groups.length === 0 || loading) {
    return (
      <>
        <Skeleton className="h-8 w-full my-1" />
        <Skeleton className="h-8 w-full my-1" />
        <Skeleton className="h-8 w-full my-1" />
      </>
    );
  }

  return (
    <Accordion
      type="multiple"
      value={openAccordionItems}
      onValueChange={setOpenAccordionItems}
      className="w-full"
      aria-label="Árvore de grupos"
    >
      {groups.map((group) => (
        <GroupNode
          key={`${version}-${group.id}`}
          version={version}
          group={group}
          onAddChild={handleAddChild}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          level={0}
        />
      ))}
    </Accordion>
  );
};

GroupTreeView.displayName = 'GroupTreeView';
