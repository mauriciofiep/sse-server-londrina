// app/layout.tsx

import { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { config } from '~/configs/config';
import 'leaflet/dist/leaflet.css';
import '~/assets/styles/main.scss';
import { MessageDialogProvider } from '~/contexts/MessageDialogContext';

export const metadata: Metadata = {
  metadataBase: new URL(config.project.url),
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
        width: 256,
        height: 256,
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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <MessageDialogProvider>
        <body className="overflow-hidden">{children}</body>
      </MessageDialogProvider>
    </html>
  );
}
