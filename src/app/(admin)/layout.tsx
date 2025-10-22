// app/(admin)/layout.tsx

import { SidebarProvider } from '@/components/ui';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';
import { CriticalAlertManager } from '~/app/(admin)/alerts/components/critical-alert-manager';
import { NotificationProvider } from '~/app/(admin)/alerts/context/NotificationContext';
import { showAction as getProfileAction } from '~/app/actions/profiles';
import { showAction as getUserMeAction } from '~/app/actions/user-me';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { ROUTES } from '~/configs/routes';
import { ProfileProvider } from '~/contexts/ProfileContext';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const responseUser = await getUserMeAction();
  if (!responseUser.success) {
    if ([401, 403].includes(responseUser.statusCode!)) {
      redirect(ROUTES.LOGIN);
    }

    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-semibold text-gray-800">Ops! Ocorreu um erro.</h1>
        <p className="text-gray-600">{responseUser.error ?? 'Erro ao buscar usuário'}</p>
      </div>
    );
  }

  // 2) Buscar profile
  const user = responseUser.data!;
  const responseProfile = await getProfileAction(user.profile_id);

  if (!responseProfile.success) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-semibold text-gray-800">Ops! Ocorreu um erro.</h1>
        <p className="text-gray-600">{responseUser.error ?? 'Erro ao buscar perfil'}</p>
      </div>
    );
  }

  // 3) Continua renderizando layout normal
  const profile = responseProfile.data!;

  return (
    <ProfileProvider profile={profile}>
      <NotificationProvider>
        <div className="flex h-screen overflow-hidden">
          <SidebarProvider>
            <AppSidebar />
            <div className="flex flex-col w-full">
              {/* Cabeçalho */}
              <Header user={user} />
              <CriticalAlertManager />

              {/* Conteúdo principal */}
              <main className="min-h-[calc(100vh-65px)] w-full overflow-y-auto text-[0.9rem] bg-bg-main transition-all duration-300 ease-in-out px-4 pt-2">
                <DynamicBreadcrumb />
                <div className="w-full max-w-full pb-3 pt-2">{children}</div>
              </main>
            </div>
          </SidebarProvider>
        </div>
      </NotificationProvider>
    </ProfileProvider>
  );
}
