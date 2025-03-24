export const BuildUrlParams = (params: Record<string, unknown>): string => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      (typeof value !== 'string' || value.trim() !== '')
    ) {
      query.append(key, String(value));
    }
  });

  return query.toString();
};
