export default function imageLoader({ src, width, quality }) {
  // Se a URL já contém protocolo, retorna diretamente
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }

  // Para imagens locais, mantém comportamento padrão
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`;
}
