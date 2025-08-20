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
    unoptimized: true,
    loader: 'custom',
    loaderFile: './src/utils/imageLoader.js',
    domains: [
      'localhost',
      '1142-review-develop-3zknud.k8s.senailondrina.com',
      '1138-review-feature-fi-7hyg9f.k8s.senailondrina.com',
      'cml-back-end.k8s.senailondrina.com',
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '*.k8s.senailondrina.com',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: '1142-review-develop-3zknud.k8s.senailondrina.com',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: '1138-review-feature-fi-7hyg9f.k8s.senailondrina.com',
        pathname: '/storage/**',
      },
    ],
  },
};

export default withPWA(nextConfig);
