'use client';

import React, { useMemo } from 'react';
import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { ModulesCheckboxTable } from './components/modules-checkbox-table';
import { SelectionControls } from './components/selection-controls';

interface LuminairesTable<T extends TemporaryPublicLightingPoint> {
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

export function LuminairesTable<T extends TemporaryPublicLightingPoint>({
  data,
  loading = false,
  error,
  noDataMessage = 'Nenhum registro encontrado.',
  readOnly = false,
  selectedModules,
  showTitle = true,
  onSelectionChange,
}: LuminairesTable<T>) {
  // Memoize derived data to avoid recalculating on every render
  const { tags, maxModules, allModuleIds } = useMemo(() => {
    const tags = data.map((item) => item.tag);
    const maxModules = Math.max(
      ...data.map((item) => item.remote_management_modules?.length ?? 0),
      0,
    );
    const allModuleIds = data.flatMap(
      (item) =>
        item.remote_management_modules?.map(
          (module) => module.remote_management_modules_public_lighting_point_id,
        ) || [],
    );
    return { tags, maxModules, allModuleIds };
  }, [data]);

  /**
   * Alterna a seleção de um módulo individual
   */
  const toggleModuleSelection = (moduleId: string | number, checked: boolean) => {
    // moduleId é o memsmo que remote_management_modules_public_lighting_point_id
    const newSelection = new Set(selectedModules);
    if (checked) {
      newSelection.add(moduleId);
    } else {
      newSelection.delete(moduleId);
    }
    // Chama a prop onSelectionChange passando um ARRAY
    onSelectionChange(Array.from(newSelection));
  };

  /**
   * Alterna a seleção de todos os módulos
   */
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
    // <div className="grid grid-cols-12 gap-4">
    <div className="flex flex-col lg:flex-row gap-2 w-full">
      <SelectionControls
        allSelected={allSelected}
        toggleSelectAll={toggleSelectAll}
        readOnly={readOnly}
        hasModules={allModuleIds.length > 0}
      />
      <div className="flex-1 min-w-0">
        {showTitle && (
          <div className="font-bold text-gray-500 mb-2">Pontos IP com múltiplos módulos</div>
        )}

        <div className="overflow-x-auto">
          <div className="relative">
            <ModulesCheckboxTable
              tags={tags}
              maxModules={maxModules}
              data={data}
              selectedModules={selectedModules}
              readOnly={readOnly}
              toggleModuleSelection={toggleModuleSelection}
            />
          </div>
        </div>
        {error && <p className="text-[0.8rem] font-medium text-destructive mt-1">{error}</p>}
      </div>
    </div>
  );
}
