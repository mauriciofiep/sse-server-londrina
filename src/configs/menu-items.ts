// configs/menu-items.ts

import {
  Home,
  Map,
  UserPen,
  Users,
  ServerCog,
  Lightbulb,
  LucideProps,
  Settings,
  Tv,
  Lock,
  Clock,
  Server,
  TriangleAlert,
  Network,
  Zap,
  LightbulbIcon,
  Group,
  ClockAlert,
} from 'lucide-react';
import { ROUTES } from './routes';
import { ForwardRefExoticComponent, RefAttributes } from 'react';

export interface MenuItem {
  title: string;
  url: string;
  icon: ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>;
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
    title: 'Luminárias',
    url: ROUTES.LUMINAIRES,
    icon: Lightbulb,
    permission: 'view_lighting_model',
  },
  {
    title: 'Gateways',
    url: ROUTES.GATEWAYS,
    icon: Network,
    permission: 'view_gateway',
  },
  {
    title: 'Módulo Telegestão',
    url: ROUTES.MODULES,
    icon: Tv,
    permission: 'view_management_module',
  },
  {
    title: 'Parâmetros',
    url: 'parameters',
    icon: Settings,
    permission: 'config_platform_parameters',
    subItems: [
      {
        title: 'Plataforma',
        url: ROUTES.PARAMETERS_PLATFORMA,
        icon: Lock,
        permission: 'config_platform_parameters',
      },
      {
        title: 'Telegestão',
        url: ROUTES.PARAMETERS_TELEMANAGEMENT,
        icon: Lock,
        permission: 'list_parameters_telemanagement',
      },
    ],
  },
  {
    title: 'Modos de Operação',
    url: 'operation-modes',
    icon: Server,
    permission: 'list_standard_operating_modes',
    subItems: [
      {
        title: 'Padrão',
        url: ROUTES.OPERATION_MODES_STANDARD,
        icon: Tv,
        permission: 'list_standard_operating_modes',
      },
      {
        title: 'Temporário',
        url: ROUTES.OPERATION_MODES_TEMPORARY,
        icon: Clock,
        permission: 'list_temporary_operating_modes',
      },
    ],
  },
  {
    title: 'Grupos',
    url: ROUTES.GROUPS,
    icon: Group,
    permission: 'list_group',
  },
  {
    title: 'Mapa',
    url: ROUTES.MAP,
    icon: Map,
  },
  {
    title: 'Alertas',
    url: ROUTES.ALERTS,
    icon: TriangleAlert,
    permission: 'view_alert',
  },
  {
    title: 'Ocorências',
    url: ROUTES.OCCURRENCES,
    icon: Zap,
    permission: 'view_occurrences',
  },
  {
    title: 'Pontos IP',
    url: ROUTES.PUBLIC_LIGHTING_POINTS,
    icon: LightbulbIcon,
    permission: 'list_ip_point',
  },
  {
    title: 'Pendências',
    url: ROUTES.PENDING_PARAMETERS,
    icon: ClockAlert,
    permission: 'list_report_pending_update_modules',
  },
];
