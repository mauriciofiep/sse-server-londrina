'use client';

import { DropdownMenuItem } from '@/components/ui';
import { logout } from '~/app/actions/auth';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { LogOut } from 'lucide-react';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const result = await logout();

    if (result.success) {
      // Caso o logout seja bem-sucedido, redireciona o usuário para a página de login
      // utilizando `replace` para não permitir voltar ao histórico.
      router.replace(ROUTES.LOGIN);
    } else {
      // Caso haja erro no logout, opcionalmente exiba uma mensagem ao usuário:
      // Se tiver um sistema de notificação/toast, você poderia chamar aqui.
      console.error('Falha ao fazer logout:', result.error);

      // Ainda assim, redireciona para a página de login:
      router.replace(ROUTES.LOGIN);
    }
  };

  return (
    <DropdownMenuItem onClick={handleLogout}>
      <div className="inline-flex items-center gap-2">
        <LogOut />
        <span>Logout</span>
      </div>
    </DropdownMenuItem>
  );
}
