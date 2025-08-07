import { Dispatch, SetStateAction, useCallback, useState } from 'react';
import { getBulkPointsComponents, listComponentsByType } from '~/app/actions/components';
import { ModalPoint } from '..';
import { UnifiedComponentType } from './use-component-types';

export const useExistingComponents = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadExistingComponents = useCallback(
    async (
      points: ModalPoint[],
      setComponentTypes: Dispatch<SetStateAction<UnifiedComponentType[]>>,
    ) => {
      if (!points.length) return;

      setIsLoading(true);
      setError(null);

      try {
        const pointIds = points.map((point) => parseInt(point.id, 10));
        const response = await getBulkPointsComponents(pointIds);

        if (response.data) {
          const existingTypes: UnifiedComponentType[] = response.data.map((type) => ({
            ...type,
            selectedComponentId: '',
            availableComponents: [],
            isLoadingComponents: false,
            isFromExistingPoints: true,
          }));

          setComponentTypes(existingTypes);

          // Load components for each existing type
          const loadPromises = existingTypes.map(async (type) => {
            try {
              const componentsResponse = await listComponentsByType(type.id);
              if (componentsResponse.data) {
                setComponentTypes((prev) =>
                  prev.map((item) =>
                    item.id === type.id
                      ? {
                          ...item,
                          availableComponents: componentsResponse.data,
                          isLoadingComponents: false,
                        }
                      : item,
                  ),
                );
              }
            } catch (error) {
              console.error(`Error loading components for type ${type.name}:`, error);
              setComponentTypes((prev) =>
                prev.map((t) => (t.id === type.id ? { ...t, isLoadingComponents: false } : t)),
              );
            }
          });

          await Promise.all(loadPromises);
        }
      } catch (error) {
        console.error('Error loading existing components:', error);
        setError('Failed to load existing components');
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    isLoading,
    error,
    loadExistingComponents,
  };
};
