// src/contexts/SidebarContext.tsx

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Define a estrutura do contexto
interface SidebarContextProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  activeRoute: string;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

// Hook para consumir o contexto
export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebarContext deve ser usado dentro de SidebarProvider');
  }
  return context;
};

// Provider do contexto
export const SidebarProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    // Inicializa o estado com base no cookie
    if (typeof window !== 'undefined') {
      const cookie = document.cookie.split('; ').find((row) => row.startsWith('sidebar:state='));
      return cookie ? cookie.split('=')[1] === 'true' : true; // Padrão aberto
    }
    return true; // Padrão no servidor
  });

  const [activeRoute, setActiveRoute] = useState<string>(pathname);

  // Atualiza o activeRoute sempre que a rota muda
  useEffect(() => {
    setActiveRoute(pathname);
  }, [pathname]);

  // Persiste o estado da sidebar no cookie
  useEffect(() => {
    document.cookie = `sidebar:state=${isOpen}; path=/; max-age=${60 * 60 * 24 * 7}`; // 7 dias
  }, [isOpen]);

  const toggleSidebar = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <SidebarContext.Provider value={{ isOpen, toggleSidebar, activeRoute }}>
      {children}
    </SidebarContext.Provider>
  );
};
