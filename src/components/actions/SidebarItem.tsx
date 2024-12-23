// src/components/actions/ShowButton.tsx
'use client';

import { Authorize } from '../Authorize';
import {
  SidebarMenuButton,
  SidebarMenuItem,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from '@/components/ui';
import { MenuItem } from '~/configs/menu-items';

interface ShowButtonProps {
  item: MenuItem;
  isActive: boolean;
}

export function SidebarItem({ item, isActive }: ShowButtonProps) {
  const onClick = (title: string) => () => {
    document.cookie = `sidebar:activeButton=${encodeURIComponent(title)}; path=/; max-age=31536000`;
  };

  return (
    <Authorize permission={item.permission}>
      {item.subItems ? (
        <Collapsible>
          <CollapsibleTrigger>
            <SidebarMenuButton isActive={isActive} onClick={onClick(item.title)} title={item.title}>
              <item.icon color="white" />
              <span className="white-text">{item.title}</span>
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItems.map((subItem) => (
                <SidebarMenuSubItem key={subItem.title}>
                  <SidebarMenuButton
                    asChild
                    onClick={onClick(subItem.title)}
                    className={isActive ? 'bg-green-600 text-white' : ''}
                  >
                    <a href={subItem.url} className="inline-flex items-center gap-2">
                      <subItem.icon color="white" />
                      <span className="white-text">{subItem.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <SidebarMenuItem>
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
      )}
    </Authorize>
  );
}
