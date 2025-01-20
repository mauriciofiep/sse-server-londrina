// utils/format-date.ts
export const formatDate = (dateString: string): string => {
  if (!dateString) return 'Data não disponível';

  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return 'Data inválida';
  }

  // Extrai componentes da data usando métodos UTC
  const day = date.getUTCDate().toString().padStart(2, '0');
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0'); // Janeiro é 0
  const year = date.getUTCFullYear();

  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();

  // Verifica se a hora é diferente de 00:00
  const hasTime = hours !== 0 || minutes !== 0;

  if (hasTime) {
    const formattedHours = hours.toString().padStart(2, '0');
    const formattedMinutes = minutes.toString().padStart(2, '0');
    return `${day}/${month}/${year} ${formattedHours}:${formattedMinutes}`;
  } else {
    return `${day}/${month}/${year}`;
  }
};
