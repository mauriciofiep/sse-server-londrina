// components/header.tsx
import { SidebarTrigger } from '@/components/ui';
import LogoutButton from '~/components/auth/LogoutButton';

import {
  SidebarMenuButton,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui"

export function Header() {
  return (
    <header className="flex items-center justify-between p-1 bg-white border-b border-gray-200">
      {/* Lado esquerdo do header */}
      <div className="flex items-center space-x-2">
        <SidebarTrigger />

        <h1 className="text-xl font-semibold">Título do Painel</h1>
        {/* Outros itens à esquerda, se necessário */}
      </div>

      {/* Lado direito do header */}
      <div className="flex items-center space-x-2">
        {/* Outros botões ou itens */}
      </div>
    </header>
  );
}
