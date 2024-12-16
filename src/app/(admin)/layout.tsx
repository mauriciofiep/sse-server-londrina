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

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const defaultOpen = cookieStore.get('sidebar:state')?.value === 'true';

  const activeButton = cookieStore.get('sidebar:activeButton')?.value || '';

  const responseUser = await getUserMeAction(); // Obter o usuário logado

  if (!responseUser.success) {
    return <div>{responseUser.error}</div>;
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
          <PermissionsProvider permissions={permissions}>
            <AppSidebar activeButton={activeButton} />
            <div className="flex flex-1 flex-col">
              {/* Cabeçalho */}
              <Header user={user} />
              <div className="m-4">
                <DynamicBreadcrumb />
              </div>{' '}
              {/* Conteúdo principal */}
              <main className="flex-1 overflow-hidden">{children}</main>
            </div>
          </PermissionsProvider>
        </SidebarProvider>
      </body>
    </html>
  );
}
