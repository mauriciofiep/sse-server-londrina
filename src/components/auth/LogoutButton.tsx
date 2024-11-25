// components/LogoutButton.tsx

'use client';

import { Button } from '@/components/ui/button';
import { logout } from '~/app/actions/auth';
import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const result = await logout();

    if (result.success) {
      // Redirecionar para a página de login
      router.push(ROUTES.LOGIN);
    } else {
      // Opcional: exibir mensagem de erro ou lidar com o erro de outra forma
      console.error('Falha ao fazer logout:', result.error);
      // Ainda assim, podemos redirecionar o usuário
      router.push(ROUTES.LOGIN);
    }
  };

  return <Button onClick={handleLogout}>Sair</Button>;
}
