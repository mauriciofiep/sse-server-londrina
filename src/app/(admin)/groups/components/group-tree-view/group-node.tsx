'use client';

import React, { memo, useCallback } from 'react';
import { Group } from '~/interfaces/group';
import { AccordionItem, AccordionTrigger, AccordionContent } from '~/components/ui/accordion';
import { Button } from '~/components/ui/button';
import { Edit3, Trash2, FolderPlus, FolderSearch } from 'lucide-react';
import { cn } from '~/lib/utils';

interface GroupNodeProps {
  group: Group;
  onAddChild: (group: Group) => void;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
  onView: (group: Group) => void;
  level?: number;
}

export const GroupNode: React.FC<GroupNodeProps> = memo(
  ({ group, onAddChild, onEdit, onDelete, onView, level = 0 }) => {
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
              <Button
                variant="ghost"
                size="icon"
                title="Adicionar Subgrupo"
                onClick={handleAddChild}
                className="h-7 w-7 hover:bg-transparent"
                aria-label="Adicionar Subgrupo"
              >
                <FolderPlus size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Visualizar Grupo"
                onClick={handleView}
                className="h-7 w-7 hover:bg-transparent"
                aria-label="Visualizar Grupo"
              >
                <FolderSearch size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Editar Grupo"
                onClick={handleEdit}
                className="h-7 w-7 hover:bg-transparent"
                aria-label="Editar Grupo"
              >
                <Edit3 size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Excluir Grupo"
                onClick={handleDelete}
                className="h-7 w-7 hover:bg-transparent"
                aria-label="Excluir Grupo"
              >
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="pl-4 pt-1 pb-2">
            {group.sub_groups && group.sub_groups.length > 0 ? (
              group.sub_groups.map((child) => (
                <GroupNode
                  key={child.id}
                  group={child}
                  onAddChild={onAddChild}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onView={onView}
                  level={level + 1}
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
  },
);

GroupNode.displayName = 'GroupNode';
