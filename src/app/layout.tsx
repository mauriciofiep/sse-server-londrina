// app/layout.tsx

import { ReactNode } from 'react';
import type { Metadata } from 'next';
import { config } from '~/configs/config';
import 'leaflet/dist/leaflet.css';
import '~/assets/styles/main.scss';

export const metadata: Metadata = {
  title: {
    template: `%s | ${config.project.name}`,
    default: config.project.name,
  },
  description: config.project.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
