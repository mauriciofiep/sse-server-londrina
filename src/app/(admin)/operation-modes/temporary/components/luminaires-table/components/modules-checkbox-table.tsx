'use client';
import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui';
import { getDirectionLabel } from '~/constants/point';
import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';

interface ModulesCheckboxTable<T extends TemporaryPublicLightingPoint> {
  tags: string[];
  maxModules: number;
  data: T[];
  selectedModules: Set<string | number>;
  readOnly: boolean;
  toggleModuleSelection: (moduleId: string | number, checked: boolean) => void;
}

export const ModulesCheckboxTable = <T extends TemporaryPublicLightingPoint>({
  tags,
  maxModules,
  data,
  selectedModules,
  readOnly,
  toggleModuleSelection,
}: ModulesCheckboxTable<T>) => {
  return (
    <Table>
      <TableHeader className="sticky top-0 bg-background z-10 text-nowrap">
        <TableRow>
          {tags.map((description, index) => (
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
                      aria-label={`Selecionar ${getDirectionLabel(moduleItem.luminaire_model?.direction) || moduleItem.mac}`}
                    />
                    {getDirectionLabel(moduleItem.luminaire_model?.direction) || moduleItem.mac}
                  </label>
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
