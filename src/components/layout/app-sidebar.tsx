'use client';

import Image from 'next/image';
import './app-sidebar.css';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  Separator,
} from '@/components/ui';

import { items } from '~/configs/menu-items';

interface AppSidebarProps {
  activeButton?: string;
}

export function AppSidebar({ activeButton }: AppSidebarProps) {
  const onClick = (title: string) => () => {
    // Definir cookie no cliente
    document.cookie = `sidebar:activeButton=${encodeURIComponent(title)}; path=/; max-age=31536000`;
    // Atualizar a página ou o estado se necessário
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="centered-image">
          <Image src="/images/icon.png" alt="Logo" height={50} width={50} />
        </div>
      </SidebarHeader>
      <Separator className="t-4 bg-green-600" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = activeButton === item.title;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      onClick={onClick(item.title)}
                      className={isActive ? 'bg-green-600 text-white' : ''}
                    >
                      <a href={item.url} className="inline-flex items-center gap-2">
                        <item.icon color="white" />
                        <span className="white-text">{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
