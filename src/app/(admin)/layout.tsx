// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { cookies } from 'next/headers';
import { showAction as getUserMeAction } from '~/app/actions/user-me';
import { showAction as getProfileAction } from '~/app/actions/profiles';
import { PermissionsProvider } from '~/contexts/PermissionsContext';
import { redirect } from 'next/navigation';
import { ROUTES } from '~/configs/routes';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  const activeButton = cookieStore.get('sidebar:activeButton')?.value || '';

  const responseUser = await getUserMeAction(); // Obter o usuário logado

  if (!responseUser.success) {
    if (responseUser.statusCode === 401) {
      if (responseUser.statusCode === 401) {
        let hostUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

        if (process.env.NODE_ENV === 'development') {
          hostUrl = 'http://localhost:3000';
        }

        // Chamamos a rota /api/logout no servidor
        await fetch(`${hostUrl}/api/logout`, {
          method: 'POST',
        });

        // Agora redirecionar server-side sem window
        redirect(ROUTES.LOGIN);
      }
    }

    return <div> Erro: {responseUser.error}</div>;
  }

  const user = responseUser.data!.data!; // Garantir que user existe

  // get profile
  const responseProfile = await getProfileAction(user.profile_id);

  if (!responseProfile.success) {
    return <div>{responseProfile.error}</div>;
  }

  const permissions = responseProfile.data!.permissions;

  return (
    <html lang="pt-BR">
      <body className="flex h-screen overflow-hidden">
        <SidebarProvider defaultOpen={defaultOpen}>
          <AppSidebar activeButton={activeButton} />
          <div className="flex flex-1 flex-col">
            <PermissionsProvider permissions={permissions}>
              {/* Cabeçalho */}
              <Header user={user} />
              <div className="m-4">
                <DynamicBreadcrumb />
              </div>{' '}
              {/* Conteúdo principal */}
              <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
            </PermissionsProvider>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
