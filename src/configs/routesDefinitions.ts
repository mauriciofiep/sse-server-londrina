import { ROUTES } from './routes';

export interface RouteDefinition {
  path: string;
  label: string;
  parent?: string;
  permission?: string;
  protected?: boolean;
}

export const ROUTE_DEFINITIONS: Record<string, RouteDefinition> = {
  [ROUTES.HOME]: { path: ROUTES.HOME, label: 'Home' },
  [ROUTES.UNAUTHORIZED]: { path: ROUTES.UNAUTHORIZED, label: '' },
  [ROUTES.LOGIN]: { path: ROUTES.LOGIN, label: 'Login' },
  [ROUTES.FORGOT_PASSWORD]: { path: ROUTES.FORGOT_PASSWORD, label: 'Esqueceu a Senha' },
  '/reset-password': { path: '/reset-password', label: 'Redefinir Senha', parent: ROUTES.HOME },
  '/verify-email': { path: '/verify-email', label: 'Verificar E-mail', parent: ROUTES.HOME },
  '/send-verification-email': {
    path: '/send-verification-email',
    label: 'Enviar Verificação de E-mail',
    parent: ROUTES.HOME,
  },
  [ROUTES.PROFILES]: {
    path: ROUTES.PROFILES,
    label: 'Perfis',
    parent: ROUTES.HOME,
    permission: 'list_profile',
    protected: true,
  },
  [ROUTES.PROFILES_NEW]: {
    path: ROUTES.PROFILES_NEW,
    label: 'Novo Perfil',
    parent: ROUTES.PROFILES,
    permission: 'create_profile',
    protected: true,
  },
  '/profiles/:id/edit': {
    path: '/profiles/:id/edit',
    label: 'Editar Perfil',
    parent: ROUTES.PROFILES,
    permission: 'edit_profile',
    protected: true,
  },
  '/profiles/:id': {
    path: '/profiles/:id',
    label: 'Visualizar Perfil',
    parent: ROUTES.PROFILES,
    permission: 'view_profile',
    protected: true,
  },
  [ROUTES.USERS]: {
    path: ROUTES.USERS,
    label: 'Usuários',
    parent: ROUTES.HOME,
    permission: 'list_user',
    protected: true,
  },
  [ROUTES.USERS_NEW]: {
    path: ROUTES.USERS_NEW,
    label: 'Novo Usuário',
    parent: ROUTES.USERS,
    permission: 'create_user',
    protected: true,
  },
  '/users/:id/edit': {
    path: '/users/:id/edit',
    label: 'Editar Usuário',
    parent: ROUTES.USERS,
    permission: 'edit_user',
    protected: true,
  },
  '/users/:id': {
    path: '/users/:id',
    label: 'Visualizar Usuário',
    parent: ROUTES.USERS,
    permission: 'view_user',
    protected: true,
  },
  [ROUTES.USERS_ME]: {
    path: ROUTES.USERS_ME,
    label: 'Meu Perfil',
    parent: ROUTES.HOME,
    protected: true,
  },
  [ROUTES.COMPONENTS]: {
    path: ROUTES.COMPONENTS,
    label: 'Componentes',
    parent: ROUTES.HOME,
    permission: 'list_component',
    protected: true,
  },
  [ROUTES.COMPONENTS_NEW]: {
    path: ROUTES.COMPONENTS_NEW,
    label: 'Novo Componente',
    parent: ROUTES.COMPONENTS,
    permission: 'create_component',
    protected: true,
  },
  '/components/:id/edit': {
    path: '/components/:id/edit',
    label: 'Editar Componente',
    parent: ROUTES.COMPONENTS,
    permission: 'edit_component',
    protected: true,
  },
  '/components/:id': {
    path: '/components/:id',
    label: 'Visualizar Componente',
    parent: ROUTES.COMPONENTS,
    permission: 'view_component',
    protected: true,
  },
  [ROUTES.LUMINAIRES]: {
    path: ROUTES.LUMINAIRES,
    label: 'Luminárias',
    parent: ROUTES.HOME,
    permission: 'list_lighting_model',
    protected: true,
  },
  [ROUTES.LUMINAIRES_NEW]: {
    path: ROUTES.LUMINAIRES_NEW,
    label: 'Nova Luminária',
    parent: ROUTES.LUMINAIRES,
    permission: 'create_lighting_model',
    protected: true,
  },
  '/luminaires/:id/edit': {
    path: '/luminaires/:id/edit',
    label: 'Editar Luminária',
    parent: ROUTES.LUMINAIRES,
    permission: 'edit_lighting_model',
    protected: true,
  },
  '/luminaires/:id': {
    path: '/luminaires/:id',
    label: 'Visualizar Luminária',
    parent: ROUTES.LUMINAIRES,
    permission: 'view_lighting_model',
    protected: true,
  },
  [ROUTES.MODULES]: {
    path: ROUTES.MODULES,
    label: 'Módulo Telegestão',
    parent: ROUTES.HOME,
    permission: 'list_management_module',
    protected: true,
  },
  [ROUTES.MODULES_NEW]: {
    path: ROUTES.MODULES_NEW,
    label: 'Novo Módulo Telegestão',
    parent: ROUTES.MODULES,
    permission: 'create_management_module',
    protected: true,
  },
  '/modules/:id/edit': {
    path: '/modules/:id/edit',
    label: 'Editar Módulo Telegestão',
    parent: ROUTES.MODULES,
    permission: 'edit_management_module',
    protected: true,
  },
  '/modules/:id': {
    path: '/modules/:id',
    label: 'Visualizar Módulo Telegestão',
    parent: ROUTES.MODULES,
    permission: 'view_management_module',
    protected: true,
  },
  [ROUTES.PARAMETERS_PLATFORMA]: {
    path: ROUTES.PARAMETERS_PLATFORMA,
    label: 'Parâmetros da Plataforma',
    parent: ROUTES.HOME,
    permission: 'config_platform_parameters',
    protected: true,
  },
  [ROUTES.PARAMETERS_TELEGESTAO]: {
    path: ROUTES.PARAMETERS_TELEGESTAO,
    label: 'Parâmetros de Telegestão',
    parent: ROUTES.HOME,
    permission: 'view_parameters_telemanagement',
    protected: true,
  },
  [ROUTES.MAP]: { path: ROUTES.MAP, label: 'Mapa', parent: ROUTES.HOME },
};
