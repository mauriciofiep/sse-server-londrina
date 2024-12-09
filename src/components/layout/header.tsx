// components/header.tsx
import { SidebarTrigger } from '@/components/ui';
import Image from 'next/image';
import LogoutButton from '../auth/LogoutButton';

export function Header() {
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
      <div className="flex items-center space-x-2">
        <LogoutButton />

        {/* Outros botões ou itens */}
      </div>
    </header>
  );
}
