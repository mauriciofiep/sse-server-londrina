// app/layout.tsx

import { ReactNode } from 'react';
import type { Metadata } from 'next';
import { config } from '~/configs/config';
import 'leaflet/dist/leaflet.css';
import '~/assets/styles/main.scss';
import { MessageDialogProvider } from '~/contexts/MessageDialogContext';

export const metadata: Metadata = {
  title: {
    template: `%s | ${config.project.name}`,
    default: config.project.name,
  },
  manifest: '/manifest.json',
  description: config.project.description,
  openGraph: {
    images: [
      {
        url: '/icon512_maskable.png',
        width: 1200,
        height: 630,
        alt: config.project.name,
      },
    ],
    title: config.project.name,
    description: config.project.description,
    type: 'website',
    locale: 'pt_BR',
    url: config.project.url,
    siteName: config.project.name,
  },
  appleWebApp: true,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <MessageDialogProvider>
        <body>{children}</body>
      </MessageDialogProvider>
    </html>
  );
}
