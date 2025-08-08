import { Trash2 } from 'lucide-react';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { UnifiedComponentType } from '../../../hooks/use-component-types';

interface ComponentTypeItemProps {
  type: UnifiedComponentType;
  onComponentChange: (typeId: number, componentId: string) => void;
  onRemove: (typeId: number) => void;
}

export const ComponentTypeItem = ({
  type,
  onComponentChange,
  onRemove,
}: ComponentTypeItemProps) => {
  return (
    <div key={type.id} className="grid grid-cols-12 gap-4 items-center py-2">
      <div className="col-span-3">
        <span className="text-sm">{type.name}</span>
      </div>
      <div className="col-span-7">
        <Select
          value={type.selectedComponentId}
          onValueChange={(value) => onComponentChange(type.id, value)}
          disabled={type.isLoadingComponents}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={
                type.isLoadingComponents
                  ? 'Carregando componentes...'
                  : type.isFromExistingPoints
                    ? '--- Selecione um novo componente ---'
                    : '--- Selecione um componente para substituir ---'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {type.availableComponents?.length
              ? type.availableComponents.map((component) => (
                  <SelectItem key={component.id} value={component.id.toString()}>
                    {component.name}
                  </SelectItem>
                ))
              : !type.isLoadingComponents && (
                  <SelectItem value="no-components" disabled>
                    Nenhum componente disponível
                  </SelectItem>
                )}
          </SelectContent>
        </Select>
      </div>
      <div className="col-span-2 flex justify-center">
        <Button variant="ghost" size="sm" onClick={() => onRemove(type.id)} className="p-1">
          <Trash2 size={16} className="text-red-500" />
        </Button>
      </div>
    </div>
  );
};
