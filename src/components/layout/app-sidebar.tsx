'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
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

export function AppSidebar() {
  const pathname = usePathname();

  const onClick = (title: string) => () => {
    // Definir cookie no cliente
    document.cookie = `sidebar:activeButton=${encodeURIComponent(title)}; path=/; max-age=31536000`;
  };

  const profile = useProfile();

  if (!profile) {
    return null;
  }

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
                  pathname === item.url ||
                  (item.subItems && item.subItems.some((sub) => sub.url === pathname));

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
                            onClick={onClick(item.title)}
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
                              const subItemActive = pathname === subItem.url;

                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuButton
                                    asChild
                                    onClick={onClick(subItem.title)}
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
                        onClick={onClick(item.title)}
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
