import { UseFormSetError, Path, FieldValues } from 'react-hook-form';

export function setFormErrorsFromApi<T extends FieldValues>(
  errors: Record<string, string[]>,
  setError: UseFormSetError<T>,
) {
  Object.entries(errors).forEach(([field, messages]) => {
    if (Array.isArray(messages) && messages.length > 0) {
      messages.forEach((message) => {
        setError(field as Path<T>, {
          type: 'server',
          message,
        });
      });
    }
  });
}
