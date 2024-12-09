// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { cookies } from 'next/headers';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  const activeButton = cookieStore.get('sidebar:activeButton')?.value || '';

  return (
    <html lang="pt-BR">
      <body className="flex h-screen overflow-hidden">
        <SidebarProvider defaultOpen={defaultOpen}>
          <AppSidebar activeButton={activeButton} />
          <div className="flex flex-1 flex-col">
            {/* Cabeçalho */}
            <Header />
            <div className="m-4">
              <DynamicBreadcrumb />
            </div>{' '}
            {/* Conteúdo principal */}
            <main className="flex-1 overflow-hidden">{children}</main>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
