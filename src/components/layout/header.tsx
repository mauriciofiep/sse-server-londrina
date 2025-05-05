'use client';
import {
  SidebarTrigger,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
  SidebarMenuButton,
} from '@/components/ui';
import Image from 'next/image';
import LogoutButton from '../../app/(auth)/components/LogoutButton';
import { ChevronDown, User } from 'lucide-react';
import { ROUTES } from '~/configs/routes';
import { HeaderProps } from '~/interfaces/header';
import Link from 'next/link';
import { NotificationBell } from '~/app/(admin)/alerts/components/notification-bell';
import { useNotifications } from '~/app/(admin)/alerts/context/NotificationContext';

export function Header({ user }: HeaderProps) {
  const userName = user?.name || 'Usuário';
  const profileName = user?.profile || 'Perfil';

  const { notifications, loading } = useNotifications();

  return (
    <header className="flex items-center justify-between p-1 bg-white border-b border-gray-200">
      {/* Lado esquerdo do header */}
      <div className="flex items-center space-x-2">
        <SidebarTrigger />
        {/* Outros itens à esquerda, se necessário */}
      </div>

      {/* Centro do header */}
      <div className="flex items-center space-x-2">
        <Image src="/images/logo.png" alt="Logo" height={50} width={250} />
        {/* Outros itens no centro */}
      </div>

      {/* Lado direito do header */}
      <div className="flex items-center space-x-3">
        {/* Alerta */}
        <NotificationBell notifications={notifications} loading={loading} />

        {/* Perfil */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton>
              {userName} ({profileName})
              <ChevronDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[--radix-popper-anchor-width]">
            <DropdownMenuItem>
              <Link href={ROUTES.USERS_ME} className="inline-flex items-center gap-2">
                <User />
                <span>Perfil</span>
              </Link>
            </DropdownMenuItem>
            <LogoutButton />
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Outros botões ou itens */}
      </div>
    </header>
  );
}
