'use client';

import React, { useState, useCallback, memo } from 'react';
import { Group } from '~/interfaces/group';
import { GroupNode } from './group-node';
import { Accordion } from '~/components/ui/accordion';

interface GroupTreeViewProps {
  groups: Group[];
  version: number;
  onAddChild: (group: Group) => void;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onView: (group: Group) => void;
}

export const GroupTreeView: React.FC<GroupTreeViewProps> = memo(
  ({ groups, version, onAddChild, onEdit, onDelete, onView }) => {
    const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([]);

    // Memoize handlers para evitar re-renderizações desnecessárias
    const handleAddChild = useCallback(onAddChild, [onAddChild]);
    const handleEdit = useCallback(onEdit, [onEdit]);
    const handleDelete = useCallback(onDelete, [onDelete]);
    const handleView = useCallback(onView, [onView]);

    if (!groups || groups.length === 0) {
      return <p className="text-sm text-gray-500">Nenhum grupo cadastrado.</p>;
    }

    return (
      <Accordion
        type="multiple"
        value={openAccordionItems}
        onValueChange={setOpenAccordionItems}
        className="w-full"
        aria-label="Árvore de grupos"
        key={`tree-${version}`}
      >
        {groups.map((group) => (
          <GroupNode
            key={`${group.id}-${version}`}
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
  },
  (prevProps, nextProps) => {
    return (
      prevProps.version === nextProps.version &&
      prevProps.groups === nextProps.groups &&
      prevProps.onAddChild === nextProps.onAddChild &&
      prevProps.onEdit === nextProps.onEdit &&
      prevProps.onDelete === nextProps.onDelete &&
      prevProps.onView === nextProps.onView
    );
  },
);

GroupTreeView.displayName = 'GroupTreeView';
