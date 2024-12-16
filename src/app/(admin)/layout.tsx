// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { cookies } from 'next/headers';
import { getUserMeAction } from '~/app/actions/users';
import { getProfileAction } from '~/app/actions/profiles';
import { PermissionsProvider } from '~/contexts/PermissionsContext';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  const activeButton = cookieStore.get('sidebar:activeButton')?.value || '';

  const responseUser = await getUserMeAction(); // Obter o usuário logado

  if (!responseUser.success) {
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
              <main className="flex-1 flex flex-col overflow-hidden">
                {children}
              </main>
            </PermissionsProvider>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
