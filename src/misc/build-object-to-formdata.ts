/**
 * Converte um objeto JavaScript em um objeto FormData de forma segura.
 * Lida com diferentes tipos de dados como File, boolean, number e string.
 * Valores nulos ou indefinidos são ignorados.
 *
 * @param obj O objeto a ser convertido. O uso de genéricos com `unknown` garante a segurança de tipos.
 * @returns Um objeto FormData preenchido.
 * @template T O tipo do objeto de entrada, deve ser um objeto com chaves de string.
 */
export const objectToFormData = <T extends Record<string, unknown>>(obj: T): FormData => {
  const formData = new FormData();

  Object.entries(obj).forEach(([key, value]) => {
    if (value === undefined) {
      return;
    }

    if (value instanceof File) {
      formData.append(key, value);
    } else if (typeof value === 'boolean') {
      formData.append(key, value ? '1' : '0');
    } else if (value === null) {
      formData.append(key, '');
    } else {
      formData.append(key, String(value));
    }
  });

  return formData;
};
