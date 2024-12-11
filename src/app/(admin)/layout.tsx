// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { cookies } from 'next/headers';
import { getUserMeAction } from '~/app/actions/users';
import { ROUTES } from '~/configs/routes';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  const activeButton = cookieStore.get('sidebar:activeButton')?.value || '';

  const response = await getUserMeAction(); // Obter o usuário logado

  let hostUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  if (process.env.NODE_ENV === 'development') {
    hostUrl = 'http://localhost:3000';
  }

  if (!response.success) {
    if (response.statusCode === 401) {
      // Chamamos a rota /api/logout no servidor

      await fetch(`${hostUrl}/api/logout`, {
        method: 'POST',
      });

      // Agora redirecionar server-side sem window
      redirect(ROUTES.LOGIN);
    }

    return <div>{response.error}</div>;
  }

  return (
    <html lang="pt-BR">
      <body className="flex h-screen overflow-hidden">
        <SidebarProvider defaultOpen={defaultOpen}>
          <AppSidebar activeButton={activeButton} />
          <div className="flex flex-1 flex-col">
            {/* Cabeçalho */}
            <Header user={response.data!.data!} />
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
