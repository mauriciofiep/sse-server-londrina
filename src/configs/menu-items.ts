// Menu items.

import { Home, Map, UserPen, Users, ServerCog, LucideProps, Lock, Tv, Settings } from 'lucide-react';
import { ROUTES } from './routes';
import { ForwardRefExoticComponent, RefAttributes } from 'react';

export interface MenuItem {
  title: string;
  url: string;
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
  permission?: string;
  subItems?: MenuItem[];
}

export const items: MenuItem[] = [
  {
    title: 'Home',
    url: ROUTES.HOME,
    icon: Home,
  },
  {
    title: 'Perfis',
    url: ROUTES.PROFILES,
    icon: UserPen,
    permission: 'view_profile',
  },
  {
    title: 'Usuários',
    url: ROUTES.USERS,
    icon: Users,
    permission: 'view_user',
  },
  {
    title: 'Componentes',
    url: ROUTES.COMPONENTS,
    icon: ServerCog,
    permission: 'view_component',
  },
  {
    title: 'Parâmetros',
    url: ROUTES.PARAMETERS_PLATFORMA,
    icon: Settings,
    permission: 'config_platform_parameters',
    subItems: [
      {
        title: 'Telegestão',
        url: ROUTES.PARAMETERS_TELEGESTAO,
        icon: Tv,
        permission: 'view_parameters_telemanagement',
      },
      {
        title: 'Plataforma',
        url: ROUTES.PARAMETERS_PLATFORMA,
        icon: Lock,
        permission: 'config_platform_parameters',
      },

    ],
  },
  {
    title: 'Mapa',
    url: ROUTES.MAP,
    icon: Map,
  },
];
