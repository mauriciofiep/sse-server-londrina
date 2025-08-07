import { ComponentType } from '~/interfaces/components';
import { UnifiedComponentType } from '../hooks/use-component-types';

export class ComponentTransformers {
  static toUnifiedComponentType(
    type: ComponentType,
    isFromExistingPoints: boolean = false,
  ): UnifiedComponentType {
    return {
      id: type.id,
      name: type.name,
      status: type.status,
      selectedComponentId: '',
      availableComponents: [],
      isLoadingComponents: false,
      isFromExistingPoints,
    };
  }

  static prepareComponentsForSave(componentTypes: UnifiedComponentType[]) {
    const selectedComponents = componentTypes
      .filter((type) => type.selectedComponentId)
      .map((type) => {
        const selectedComponent = type.availableComponents?.find(
          (comp) => comp.id.toString() === type.selectedComponentId,
        );

        return {
          typeId: type.id.toString(),
          typeName: type.name,
          componentId: type.selectedComponentId,
          componentName: selectedComponent?.name,
          componentTypeId: type.id,
          action: type.isFromExistingPoints ? 'update' : 'create',
        };
      });

    const componentIds = selectedComponents.map((comp) => parseInt(comp.componentId!, 10));

    return {
      selectedComponents,
      componentIds,
    };
  }

  static filterAvailableTypes(
    allTypes: ComponentType[],
    usedTypes: UnifiedComponentType[],
  ): ComponentType[] {
    const usedTypeNames = usedTypes.map((type) => type.name);
    return allTypes.filter((type) => !usedTypeNames.includes(type.name));
  }
}
