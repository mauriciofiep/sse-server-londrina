// app/(admin)/layout.tsx

import { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui';
import { AppSidebar } from '~/components/layout/app-sidebar';
import { DynamicBreadcrumb } from '~/components/layout/breadcrumb-dynamic';
import { Header } from '~/components/layout/header';
import { showAction as getUserMeAction } from '~/app/actions/user-me';
import { showAction as getProfileAction } from '~/app/actions/profiles';
import { ProfileProvider } from '~/contexts/ProfileContext';
import { redirect } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { errorMessages } from '~/misc/api';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // 1) Buscar usuário
  const responseUser = await getUserMeAction();
  if (!responseUser.success) {
    // Se for 401 ou 403, redireciona
    if ([401, 403].includes(responseUser.statusCode!)) {
      redirect(ROUTES.LOGIN);
    }
    // Senão, mostra a página de erro
    // throw new Error(responseUser.error ?? 'Erro desconhecido ao buscar usuário');
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-semibold text-gray-800">Ops! Ocorreu um erro.</h1>
        <p className="text-gray-600">
          {responseUser.message ?? errorMessages[responseUser.statusCode!]}
        </p>
      </div>
    );
  }

  // 2) Buscar profile
  const user = responseUser.data!.data!;
  const responseProfile = await getProfileAction(user.profile_id);

  if (!responseProfile.success) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h1 className="text-4xl font-semibold text-gray-800">Ops! Ocorreu um erro.</h1>
        <p className="text-gray-600">
          {responseProfile.message ?? errorMessages[responseProfile.statusCode!]}
        </p>
      </div>
    );
  }

  // 3) Continua renderizando layout normal
  const profile = responseProfile.data!;

  return (
    <html lang="pt-BR">
      <body className="flex h-screen overflow-hidden">
        <ProfileProvider profile={profile}>
          <SidebarProvider>
            <AppSidebar />
            <div className="flex flex-1 flex-col">
              {/* Cabeçalho */}
              <Header user={user} />
              <div className="m-2">
                <DynamicBreadcrumb />
              </div>
              {/* Conteúdo principal */}
              <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
            </div>
          </SidebarProvider>
        </ProfileProvider>
      </body>
    </html>
  );
}
