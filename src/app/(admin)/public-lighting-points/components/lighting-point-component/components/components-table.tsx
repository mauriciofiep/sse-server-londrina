import React, { useMemo } from 'react';
import { Column, DataTable } from '~/components/DataTable';
import { BadgeCase } from '~/components/badge';
import { Button } from '~/components/ui';
import { Eye, Pencil, Trash } from 'lucide-react';
import { ComponentsProps } from '~/interfaces/public-lighting-point';

interface ComponentsTableProps {
  components: ComponentsProps[];
  isPending: boolean;
  readOnly: boolean;
  onView: (item: ComponentsProps) => void;
  onEdit: (item: ComponentsProps) => void;
  onDelete: (item: ComponentsProps) => void;
}

export function ComponentsTable({
  components,
  isPending,
  readOnly,
  onView,
  onEdit,
  onDelete,
}: ComponentsTableProps) {
  const columns = useMemo(
    (): Column<ComponentsProps>[] => [
      {
        key: 'type',
        header: 'Tipo',
        width: 'w-[100px]',
        render: (item) => (
          <BadgeCase
            value={item.type}
            cases={{
              luminaire: { label: 'Luminaria', variant: 'success' },
              gateway: { label: 'Gateway', variant: 'info' },
              module: { label: 'Modulo', variant: 'warning' },
              components: { label: 'Componente', variant: 'secondary' },
            }}
          />
        ),
      },
      {
        key: 'model',
        header: 'Modelo de luminária',
        render: (item) => <span>{item.model}</span>,
      },
      {
        key: 'mac',
        header: 'código de identificação',
        className: 'text-center',
        width: 'w-[150px]',
        render: (item) => <div className="text-center">{item.mac ?? '--'}</div>,
      },
      {
        key: 'reuse',
        header: 'Reaproveitamento',
        className: 'text-center',
        width: 'w-[150px]',
        render: (item) => (
          <div className="flex items-center justify-center">
            <BadgeCase
              value={item.reuse}
              cases={{
                true: { label: 'Sim', variant: 'success' },
                false: { label: 'Não', variant: 'danger' },
              }}
            />
          </div>
        ),
      },
      {
        key: 'monitored',
        header: 'Monitorado por',
        className: 'text-center',
        width: 'w-[160px]',
        render: (item) => <div className="text-center">{item.monitored ?? '--'}</div>,
      },
      {
        key: 'direction',
        header: 'Direção',
        className: 'text-center',
        width: 'w-[100px]',
        render: (item) => (
          <div className="flex items-center justify-center">
            <BadgeCase
              value={item.direction}
              cases={{
                L: { label: 'Leste', variant: 'light' },
                O: { label: 'Oeste', variant: 'light' },
                N: { label: 'Norte', variant: 'light' },
                S: { label: 'Sul', variant: 'light' },
              }}
              defaultCase={{ label: '---', variant: 'light' }}
            />
          </div>
        ),
      },
      {
        key: 'action',
        header: 'Operações',
        className: 'text-center',
        width: 'w-[120px]',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center gap-3">
              <Button
                type="button"
                size={'sm'}
                variant={'actionLink'}
                onClick={() => onView(item)}
                className="p-0"
                title="Visualizar"
              >
                <Eye />
              </Button>

              <Button
                type="button"
                size={'sm'}
                variant={'actionLink'}
                onClick={() => onEdit(item)}
                className={`p-0 ${readOnly && 'cursor-not-allowed'}`}
                title="Editar"
                disabled={readOnly}
              >
                <Pencil />
              </Button>

              <Button
                type="button"
                size={'sm'}
                variant={'actionLink'}
                onClick={() => onDelete(item)}
                className="p-0"
                title="Remover"
                disabled={readOnly}
              >
                <Trash />
              </Button>
            </div>
          </div>
        ),
      },
    ],
    [onDelete, onEdit, onView, readOnly],
  );

  return (
    <DataTable<ComponentsProps>
      columns={columns}
      data={components || []}
      loading={isPending}
      noDataMessage="Nenhum dado disponível"
    />
  );
}
