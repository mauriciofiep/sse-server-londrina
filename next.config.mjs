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
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5001',
        pathname: '/storage/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: '1142-review-develop-3zknud.k8s.senailondrina.com',
        port: '',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: 'cml-back-end.k8s.senailondrina.com',
        port: '',
        pathname: '/storage/**',
      },
    ],
  },
};

export default withPWA(nextConfig);
