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
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from '@/components/ui';

import { items } from '~/configs/menu-items';
import { hasPermission } from '~/misc/permissions';
import { useProfile } from '~/contexts/ProfileContext';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';

export function AppSidebar() {
  const { activeRoute } = useSidebar();

  const profile = useProfile();

  if (!profile) {
    return null;
  }

  // Função atualizada para verificar se a rota atual está dentro do item da sidebar
  const isRouteActive = (itemUrl: string, currentPath: string) => {
    if (itemUrl === '/') {
      return currentPath === '/';
    }

    // Verifica se a rota atual é igual ao item ou começa com item + '/'
    return currentPath === itemUrl || currentPath.startsWith(`${itemUrl}/`);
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
                // Verifica se o usuário tem permissão para ver o item
                if (item.permission && !hasPermission(profile, item.permission)) {
                  return null;
                }

                // Determina se o item ou algum subitem está ativo
                const isActive =
                  isRouteActive(item.url, activeRoute) ||
                  (item.subItems &&
                    item.subItems.some((sub) => isRouteActive(sub.url, activeRoute)));

                if (item.subItems?.length) {
                  // Item com subitens (COLLAPSIBLE)
                  return (
                    <Collapsible
                      key={item.title}
                      // Se algum subitem estiver ativo, manter aberto
                      defaultOpen={isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            asChild
                            // marca como ativo caso item ou subitens estejam ativos
                            className={isActive ? 'bg-green-600 text-white' : ''}
                          >
                            <div className="inline-flex items-center gap-2">
                              <item.icon color="white" />
                              <span className="white-text">{item.title}</span>
                              <ChevronDown className="ml-auto" />
                            </div>
                          </SidebarMenuButton>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.subItems.map((subItem) => {
                              // Verifica individualmente se o subItem está ativo
                              const subItemActive = isRouteActive(subItem.url, activeRoute);

                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuButton
                                    asChild
                                    className={subItemActive ? 'bg-green-600 text-white' : ''}
                                  >
                                    <Link
                                      href={subItem.url}
                                      className="inline-flex items-center gap-2"
                                    >
                                      <subItem.icon color="white" />
                                      <span className="white-text">{subItem.title}</span>
                                    </Link>
                                  </SidebarMenuButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                } else {
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={isActive ? 'bg-green-600 text-white' : ''}
                      >
                        {item.url ? (
                          <Link href={item.url} className="inline-flex items-center gap-2">
                            <item.icon color="white" />
                            <span className="white-text">{item.title}</span>
                          </Link>
                        ) : (
                          <div className="inline-flex items-center gap-2 cursor-default">
                            <item.icon color="white" />
                            <span className="white-text">{item.title}</span>
                          </div>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
