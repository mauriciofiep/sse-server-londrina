import { UnifiedComponentType } from '../../hooks/use-component-types';
import { ComponentTypeItem } from './component-type-item';

interface ComponentTypeListProps {
  componentTypes: UnifiedComponentType[];
  onComponentChange: (typeId: number, componentId: string) => void;
  onRemove: (typeId: number) => void;
  isLoading?: boolean;
  errors?: string;
}

export const ComponentTypeList = ({
  componentTypes,
  onComponentChange,
  onRemove,
  isLoading = false,
  errors,
}: ComponentTypeListProps) => {
  return (
    <>
      <div className="flex-1">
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
      {errors && <small className="text-red-600 text-xs">{errors}</small>}
    </>
  );
};
