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
      },
      {
        protocol: 'https',
        hostname: '1142-review-develop-3zknud.k8s.senailondrina.com/**',
      },
      {
        protocol: 'https',
        hostname: 'cml-back-end.k8s.senailondrina.com/**',
      },
    ],
  },
};

export default withPWA(nextConfig);
