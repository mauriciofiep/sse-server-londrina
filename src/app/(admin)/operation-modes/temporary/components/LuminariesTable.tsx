'use client';

import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import React, { useMemo } from 'react';
import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';

interface DataTableProps<T> {
  data: T[];
  loading?: boolean;
  error?: React.ReactNode | string;
  noDataMessage?: string;
  maxHeight?: string;
  readOnly?: boolean;
  showTitle?: boolean;
  selectedModules: Set<string | number>;
  onSelectionChange: (newSelectionArray: Array<string | number>) => void;
}

export function LuminariesTable<T extends TemporaryPublicLightingPoint>({
  data,
  loading = false,
  error,
  noDataMessage = 'Nenhum registro encontrado.',
  readOnly = false,
  selectedModules,
  showTitle = true,
  onSelectionChange,
}: DataTableProps<T>) {
  // Memoize derived data to avoid recalculating on every render
  const { ipDescriptions, maxModules, allModuleIds } = useMemo(() => {
    const descriptions = data.map((item) => item.tag);
    const maxMods = Math.max(...data.map((item) => item.remote_management_modules?.length ?? 0), 0);
    const allIds = data.flatMap(
      (item) =>
        item.remote_management_modules?.map(
          (module) => module.remote_management_modules_public_lighting_point_id,
        ) || [],
    );
    return { ipDescriptions: descriptions, maxModules: maxMods, allModuleIds: allIds };
  }, [data]);

  const toggleModuleSelection = (moduleId: string | number, checked: boolean) => {
    const newSelection = new Set(selectedModules); // Cria cópia do Set atual
    if (checked) {
      newSelection.add(moduleId);
    } else {
      newSelection.delete(moduleId);
    }
    // Chama a prop onSelectionChange passando um ARRAY
    onSelectionChange(Array.from(newSelection));
  };

  const toggleSelectAll = () => {
    const allCurrentlySelected =
      allModuleIds.length > 0 && allModuleIds.every((id) => selectedModules.has(id));
    const newSelection = allCurrentlySelected ? new Set<string | number>() : new Set(allModuleIds);
    // Chama a prop onSelectionChange passando um ARRAY
    onSelectionChange(Array.from(newSelection));
  };

  // Early returns for loading, error and empty states
  if (loading) return <div className="p-4 text-center">Carregando...</div>;
  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-gray-500">{noDataMessage}</div>;
  }

  const allSelected =
    selectedModules.size > 0 && allModuleIds.every((id) => selectedModules.has(id));

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 md:col-span-2 flex flex-col pt-8">
        <span className="text-nowrap pb-2">Direção da luminária</span>
        <div className="pt-3">
          <Button
            aria-label={
              allSelected ? 'Desmarcar todas as luminárias' : 'Selecionar todas as luminárias'
            }
            onClick={toggleSelectAll}
            type="button"
            disabled={readOnly || allModuleIds.length === 0}
          >
            {allSelected ? 'Desmarcar todos' : 'Selecionar todos'}
          </Button>
        </div>
      </div>

      <div className="col-span-12 md:col-span-10">
        {showTitle && (
          <div className="font-bold text-gray-500">Pontos IP com múltiplos módulos</div>
        )}

        <div className="overflow-x-auto">
          <div className="relative">
            <Table>
              <TableHeader className="sticky top-0 bg-background z-10 text-nowrap">
                <TableRow>
                  {ipDescriptions.map((description, index) => (
                    <TableHead key={`head-${index}`} className="font-semibold">
                      {description}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: maxModules }).map((_, moduleIndex) => (
                  <TableRow key={`row-${moduleIndex}`}>
                    {data.map((item) => {
                      const moduleItem = item.remote_management_modules?.[moduleIndex];
                      if (!moduleItem) return <TableCell key={`empty-${item.id}-${moduleIndex}`} />;

                      return (
                        <TableCell
                          key={`cell-${item.id}-${moduleItem.remote_management_modules_public_lighting_point_id}`}
                        >
                          <label className="flex gap-2 text-nowrap items-center">
                            <Checkbox
                              disabled={readOnly}
                              checked={selectedModules.has(
                                moduleItem.remote_management_modules_public_lighting_point_id,
                              )}
                              onCheckedChange={(checked) =>
                                toggleModuleSelection(
                                  moduleItem.remote_management_modules_public_lighting_point_id,
                                  checked as boolean,
                                )
                              }
                              aria-label={`Selecionar ${moduleItem.luminaireModel?.direction || moduleItem.mac}`}
                            />
                            {moduleItem.luminaireModel?.direction || moduleItem.mac}
                          </label>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        {error && <p className="text-[0.8rem] font-medium text-destructive mt-1">{error}</p>}
      </div>
    </div>
  );
}
