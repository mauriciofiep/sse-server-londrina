export function createOptionsFromEnumLabels<T extends string>(
  labels: Record<T, string>,
): { value: T; label: string }[] {
  return (Object.entries(labels) as [T, string][]).map(([value, label]) => ({
    value: value as T,
    label,
  }));
}
