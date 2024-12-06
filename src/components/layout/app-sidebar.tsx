import { Calendar, Home, Search, Settings, Map, UserPen, Users } from 'lucide-react';
import LogoutButton from '~/components/auth/LogoutButton';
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
} from '@/components/ui';
import { ROUTES } from '~/configs/routes';

// Menu items.
const items = [
  {
    title: 'Home',
    url: ROUTES.HOME,
    icon: Home,
  },
  {
    title: 'Perfis',
    url: ROUTES.PERFIS,
    icon: UserPen,
  },
  {
    title: 'Usuários',
    url: ROUTES.USERS,
    icon: Users,
  },
  {
    title: 'Mapa',
    url: ROUTES.MAP,
    icon: Map,
  },
];

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="centered-image">
          <Image src="/images/icon.png" alt="Logo" height={50} width={50} />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon color='white' />
                      <span className="white-text">{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
