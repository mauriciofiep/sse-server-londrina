'use client';

import React, { useCallback } from 'react';

import { Edit3, FolderPlus, FolderSearch, Trash2 } from 'lucide-react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '~/components/ui/accordion';
import { Group } from '~/interfaces/group';
import { cn } from '~/lib/utils';
import { ActionGroupButton } from '../action-group-button';

interface GroupNodeProps {
  group: Group;
  onAddChild: (group: Group) => void;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onView: (group: Group) => void;
  level?: number;
  version: number;
}

export const GroupNode: React.FC<GroupNodeProps> = ({
  group,
  onAddChild,
  onEdit,
  onDelete,
  onView,
  level = 0,
  version,
}) => {
  const handleAddChild = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onAddChild(group);
    },
    [onAddChild, group],
  );
  const handleEdit = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(group);
    },
    [onEdit, group],
  );
  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete(group);
    },
    [onDelete, group],
  );
  const handleView = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onView(group);
    },
    [onView, group],
  );

  // Renderização dos níveis da árvore
  const renderConnectionLines = () =>
    Array.from({ length: level }).map((_, i) => (
      <span key={i} aria-hidden="true" className="inline-block text-gray-400">
        {i === level - 1 && '└─ '}
      </span>
    ));

  // Estilo do item raiz
  const getItemStyle = () => (level === 0 ? 'bg-primary text-white' : 'text-dark');

  return (
    <AccordionItem
      value={group.id.toString()}
      className={cn(getItemStyle(), 'rounded')}
      aria-level={level + 1}
      role="treeitem"
    >
      <AccordionTrigger>
        <div className="flex flex-wrap items-center justify-between w-full py-1">
          <div>
            {renderConnectionLines()}
            <span
              className="font-medium cursor-pointer"
              onClick={handleView}
              title={`Visualizar "${group.name}"`}
              tabIndex={0}
              role="button"
              aria-label={`Visualizar grupo ${group.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ')
                  handleView(e as unknown as React.MouseEvent);
              }}
            >
              {group.name}
            </span>
          </div>
          <div className="flex items-center space-x-1 flex-shrink-0">
            <ActionGroupButton
              permission="create_group"
              label="Adicionar Subgrupo"
              icon={<FolderPlus size={16} />}
              onClick={handleAddChild}
            />

            <ActionGroupButton
              permission="view_group"
              label="Visualizar Grupo"
              icon={<FolderSearch size={16} />}
              onClick={handleView}
            />

            <ActionGroupButton
              permission="edit_group"
              label="Editar Grupo"
              icon={<Edit3 size={16} />}
              onClick={handleEdit}
            />

            <ActionGroupButton
              permission="delete_group"
              label="Excluir Grupo"
              icon={<Trash2 size={16} />}
              onClick={handleDelete}
            />
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="pl-4 pt-1 pb-2">
          {group.sub_groups && group.sub_groups.length > 0 ? (
            group.sub_groups.map((child) => (
              <GroupNode
                key={`${version}-${level}-${child.id}`}
                group={child}
                onAddChild={onAddChild}
                onEdit={onEdit}
                onDelete={onDelete}
                onView={onView}
                level={level + 1}
                version={version}
              />
            ))
          ) : (
            <p className="py-2 text-xs text-gray-400 dark:text-gray-500">
              Nenhum subgrupo cadastrado.
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

GroupNode.displayName = 'GroupNode';
