'use client';

import Image from 'next/image';
import './app-sidebar.css';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarHeader,
  Separator,
} from '@/components/ui';
import { SidebarItem } from '@/components/actions/SidebarItem';

import { items } from '~/configs/menu-items';

interface AppSidebarProps {
  activeButton?: string;
}

export function AppSidebar({ activeButton }: AppSidebarProps) {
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

                if (item.subItems) {
                  {
                    item.subItems.map((item) => {
                      return <SidebarItem isActive={isActive} item={item} key={item.title} />;
                    })
                  }
                }
                else {
                  return <SidebarItem isActive={isActive} item={item} key={item.title} />;

                }
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
