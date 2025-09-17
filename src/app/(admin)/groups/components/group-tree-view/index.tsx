'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { Accordion } from '~/components/ui/accordion';
import { Skeleton } from '~/components/ui/skeleton';
import { Group } from '~/interfaces/group';
import { GroupNode } from './group-node';
import { findGroupPath } from './helper';

interface GroupTreeViewProps {
  groups: Group[];
  version: number;
  loading?: boolean;
  selectedGroupId?: number;
  onAddChild: (group: Group) => void;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onView: (group: Group) => void;
}

export const GroupTreeView: React.FC<GroupTreeViewProps> = ({
  groups,
  version,
  loading = false,
  selectedGroupId,
  onAddChild,
  onEdit,
  onDelete,
  onView,
}) => {
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([]);

  useEffect(() => {
    if (selectedGroupId && groups.length > 0) {
      const groupPath = findGroupPath(groups, selectedGroupId);
      if (groupPath) {
        const ancestorPath = groupPath.slice(0, -1);
        setOpenAccordionItems((prev) => {
          const newItems = new Set([...prev, ...ancestorPath]);
          return Array.from(newItems);
        });
      }
    }
  }, [selectedGroupId, groups, version]);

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
