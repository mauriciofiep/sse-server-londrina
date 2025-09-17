import { useCallback, useMemo, useState } from 'react';
import { PendingParametersProps } from '~/interfaces/pending-parameters';

export function usePendingParametersSelection(items: PendingParametersProps[]) {
  const [selected, setSelected] = useState<number[]>([]);

  const toggleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelected(items.map((item) => item.id));
      } else {
        setSelected([]);
      }
    },
    [items],
  );

  const toggleSelectOne = useCallback((item: PendingParametersProps) => {
    setSelected((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id);
      } else {
        return [...prev, item.id];
      }
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelected([]);
  }, []);

  const selectionState = useMemo(
    () => ({
      selectedCount: selected.length,
      isSelectionEmpty: selected.length === 0,
      isAllSelected: selected.length === items.length && items.length > 0,
      isPartiallySelected: selected.length > 0 && selected.length < items.length,
    }),
    [selected.length, items.length],
  );

  return {
    selected,
    ...selectionState,
    toggleSelectAll,
    toggleSelectOne,
    clearSelection,
  };
}
