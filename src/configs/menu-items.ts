// Menu items.

import { Home, Map, UserPen, Users } from 'lucide-react';
import { ROUTES } from './routes';

export const items = [
  {
    title: 'Home',
    url: ROUTES.HOME,
    icon: Home,
  },
  {
    title: 'Perfis',
    url: ROUTES.PROFILES,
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
