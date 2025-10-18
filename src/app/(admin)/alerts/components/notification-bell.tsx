'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BellRing } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useNotifications } from '~/app/(admin)/alerts/context/NotificationContext';
import { useProfile } from '~/contexts/ProfileContext';
import { logger } from '~/lib/logger';
import { getPublicLightingPointAddress } from '~/misc/get-address-public-lighting-point';
import { hasPermission } from '~/misc/permissions';

export const NotificationBell = ({ permission = 'view_alert' }: { permission?: string }) => {
  const router = useRouter();
  const profile = useProfile();
  const { notifications, loading, refreshNotifications } = useNotifications();

  const [open, setOpen] = useState<boolean>(false);

  const unreadCount = notifications.filter((alert) => alert.status === 1).length;

  // Quando abrir o dropdown, fazer refresh
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      logger.debug('[NotificationBell] Dropdown aberto, disparando refresh...');
      refreshNotifications();
    }
  };

  const handleClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);
    router.push(href);
  };

  if (!hasPermission(profile!, permission)) {
    return null;
  }

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <div className="relative cursor-pointer me-4">
          <BellRing className={`w-4 h-4 ${unreadCount ? 'text-red-500' : 'text-primary'}`} />
          {unreadCount > 0 && (
            <>
              <span className="absolute top-[-7px] start-2.5 w-4 h-4 rounded-full bg-red-500 border-2 border-white dark:border-gray-800 animate-ping" />
              <span className="absolute top-[-7px] start-2.5 flex items-center justify-center w-4 h-4 text-[8px] font-bold text-white rounded-full bg-red-500 border-2 border-white dark:border-gray-800">
                {unreadCount}
              </span>
            </>
          )}
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-[430px]">
        {loading && (
          <DropdownMenuItem>
            <div className="w-full text-center text-xs text-muted-foreground">Carregando...</div>
          </DropdownMenuItem>
        )}

        {!loading && unreadCount === 0 && (
          <DropdownMenuItem>
            <div className="w-full text-center text-xs text-muted-foreground">
              Nenhum alerta encontrado
            </div>
          </DropdownMenuItem>
        )}

        {!loading &&
          notifications.map((alert) => {
            const href = `/alerts/${alert.id}`;
            return (
              <DropdownMenuItem key={alert.id}>
                <Link href={href} legacyBehavior>
                  <a
                    onClick={(e) => handleClick(e, href)}
                    className="block text-xs text-muted-foreground w-full"
                  >
                    #{alert.id} – {alert.date_time_registration} –{' '}
                    {getPublicLightingPointAddress(alert.public_lighting_point[0])}
                  </a>
                </Link>
              </DropdownMenuItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
