// utils/format.ts

/**
 * Formata um valor booleano em uma string de sim ou não.
 * @param value Valor booleano.
 * @returns 'Sim' se verdadeiro, 'Não' se falso.
 */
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

/**
 * Formata o valor do MAC, inserindo os dois pontos entre cada par de caracteres hexadecimais.
 * @param mac Valor do MAC (pode conter :, -, ou apenas caracteres hexadecimais).
 * @returns String formatada com os dois pontos.
 */
export function formatMacAddress(mac: string): string {
  // Remove qualquer caractere que não seja hexadecimal (por segurança)
  const cleanedMac = mac.replace(/[^0-9A-Fa-f]/g, '');

  // Insere os dois pontos a cada 2 caracteres
  return cleanedMac.match(/.{1,2}/g)?.join(':') || mac;
}

/**
 * Limpa o valor do MAC, removendo caracteres especiais e deixando apenas os caracteres hexadecimais.
 * @param mac Valor do MAC (pode conter :, -, ou apenas caracteres hexadecimais).
 * @returns String com caracteres hexadecimais (suporta 12 ou 16 caracteres).
 */
export function cleanMacAddress(mac: string): string {
  // Remove qualquer caractere que não seja hexadecimal (0-9, A-F, a-f)
  return mac.replace(/[^0-9A-Fa-f]/g, '');
}
