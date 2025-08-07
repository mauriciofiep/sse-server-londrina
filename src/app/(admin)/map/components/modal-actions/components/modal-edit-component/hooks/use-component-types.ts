import { useCallback, useState } from 'react';
import { listComponentsByType, listTypes } from '~/app/actions/components';
import { Component, ComponentType } from '~/interfaces/components';

export interface UnifiedComponentType {
  id: number;
  name: string;
  status: number;
  selectedComponentId?: string;
  availableComponents?: Component[];
  isLoadingComponents?: boolean;
  isFromExistingPoints?: boolean;
}

export const useComponentTypes = () => {
  const [componentTypes, setComponentTypes] = useState<UnifiedComponentType[]>([]);
  const [availableTypes, setAvailableTypes] = useState<ComponentType[]>([]);

  const fetchAvailableTypes = useCallback(async () => {
    try {
      const response = await listTypes();
      if (response.data) {
        setAvailableTypes(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar os tipos disponíveis:', error);
    }
  }, []);

  const getAvailableTypes = useCallback(() => {
    const usedTypeNames = componentTypes.map((type) => type.name);
    return availableTypes.filter((type) => !usedTypeNames.includes(type.name));
  }, [componentTypes, availableTypes]);

  const addComponentType = useCallback(
    async (typeId: string) => {
      const selectedType = availableTypes.find((type) => type.id.toString() === typeId);
      if (!selectedType) return;

      const newType: UnifiedComponentType = {
        id: selectedType.id,
        name: selectedType.name,
        status: selectedType.status,
        selectedComponentId: '',
        availableComponents: [],
        isLoadingComponents: true,
        isFromExistingPoints: false,
      };

      setComponentTypes((prev) => [...prev, newType]);

      try {
        const response = await listComponentsByType(selectedType.id);
        if (response.data) {
          setComponentTypes((prev) =>
            prev.map((type) =>
              type.id === newType.id
                ? { ...type, availableComponents: response.data, isLoadingComponents: false }
                : type,
            ),
          );
        }
      } catch (error) {
        console.error('Error loading components:', error);
        setComponentTypes((prev) =>
          prev.map((type) =>
            type.id === newType.id ? { ...type, isLoadingComponents: false } : type,
          ),
        );
      }
    },
    [availableTypes],
  );

  const removeComponentType = useCallback((id: number) => {
    setComponentTypes((prev) => prev.filter((type) => type.id !== id));
  }, []);

  const updateComponentSelection = useCallback((typeId: number, componentId: string) => {
    if (componentId === 'no-components') return;

    setComponentTypes((prev) =>
      prev.map((type) =>
        type.id === typeId ? { ...type, selectedComponentId: componentId } : type,
      ),
    );
  }, []);

  const resetComponentTypes = useCallback(() => {
    setComponentTypes([]);
  }, []);

  const setExistingComponentTypes = useCallback((types: UnifiedComponentType[]) => {
    setComponentTypes(types);
  }, []);

  return {
    componentTypes,
    availableTypes,
    fetchAvailableTypes,
    getAvailableTypes,
    addComponentType,
    removeComponentType,
    updateComponentSelection,
    resetComponentTypes,
    setExistingComponentTypes,
  };
};
