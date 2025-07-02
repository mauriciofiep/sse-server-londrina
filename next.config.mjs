/** @type {import('next').NextConfig} */
import nextPWA from 'next-pwa';

const withPWA = nextPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    appDir: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5001', // Especifique a porta do seu backend/storage
        pathname: '/storage/**', // Permite qualquer imagem dentro do caminho /storage/
      },
      // Adicione aqui outras configurações para o ambiente de produção se necessário
      // Exemplo:
      // {
      //   protocol: 'https',
      //   hostname: 'api.seu-dominio.com',
      //   port: '',
      //   pathname: '/storage/**',
      // }
    ],
  },
};

export default withPWA(nextConfig);
