// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui';
import { AppSidebar } from '@/components/app-sidebar';
import { Header } from '@/components/header';
import { cookies } from 'next/headers';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  return (
    <html lang="pt-BR">
      <body className="flex h-screen overflow-hidden">
        <SidebarProvider defaultOpen={defaultOpen}>
          <AppSidebar />
          <div className="flex flex-1 flex-col">
            {/* Cabeçalho */}
            <Header />

            {/* Conteúdo principal */}
            <main className="flex-1 overflow-hidden">
              {children}
            </main>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
