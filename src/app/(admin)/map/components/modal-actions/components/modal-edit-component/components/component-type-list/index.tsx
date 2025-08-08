import { UnifiedComponentType } from '../../hooks/use-component-types';
import { ComponentTypeItem } from './component-type-item';

interface ComponentTypeListProps {
  componentTypes: UnifiedComponentType[];
  onComponentChange: (typeId: number, componentId: string) => void;
  onRemove: (typeId: number) => void;
  isLoading?: boolean;
}

export const ComponentTypeList = ({
  componentTypes,
  onComponentChange,
  onRemove,
  isLoading = false,
}: ComponentTypeListProps) => {
  return (
    <div className="flex-1 overflow-y-auto">
      {!isLoading && componentTypes.length === 0 ? (
        <div className="text-center text-gray-500 py-4">
          Nenhum componente encontrado nos pontos selecionados
        </div>
      ) : (
        componentTypes.map((type) => (
          <ComponentTypeItem
            key={type.id}
            type={type}
            onComponentChange={onComponentChange}
            onRemove={onRemove}
          />
        ))
      )}
    </div>
  );
};
