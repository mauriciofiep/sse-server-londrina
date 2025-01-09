export const ROUTE_DEFINITIONS: Record<
  string,
  { path: string; label: string; parent?: string; permission?: string }
> = {
  '/': { path: '/', label: 'Home' },
  '/unauthorized': { path: '/unauthorized', label: '' },
  '/login': { path: '/login', label: 'Login' },
  '/forgot-password': { path: '/forgot-password', label: 'Esqueceu a Senha' },
  '/reset-password': { path: '/reset-password', label: 'Redefinir Senha', parent: '/' },
  '/verify-email': { path: '/verify-email', label: 'Verificar E-mail', parent: '/' },
  '/send-verification-email': {
    path: '/send-verification-email',
    label: 'Enviar Verificação de E-mail',
    parent: '/',
  },
  '/profiles': { path: '/profiles', label: 'Perfis', parent: '/', permission: 'list_profile' },
  '/profiles/new': {
    path: '/profiles/new',
    label: 'Novo Perfil',
    parent: '/profiles',
    permission: 'create_profile',
  },
  '/profiles/:id/edit': {
    path: '/profiles/:id/edit',
    label: 'Editar Perfil',
    parent: '/profiles',
    permission: 'edit_profile',
  },
  '/profiles/:id': {
    path: '/profiles/:id',
    label: 'Visualizar Perfil',
    parent: '/profiles',
    permission: 'view_profile',
  },
  '/users': { path: '/users', label: 'Usuários', parent: '/', permission: 'list_user' },
  '/users/new': {
    path: '/users/new',
    label: 'Novo Usuário',
    parent: '/users',
    permission: 'create_user',
  },
  '/users/:id/edit': {
    path: '/users/:id/edit',
    label: 'Editar Usuário',
    parent: '/users',
    permission: 'edit_user',
  },
  '/users/:id': {
    path: '/users/:id',
    label: 'Visualizar Usuário',
    parent: '/users',
    permission: 'view_user',
  },
  '/me': { path: '/me', label: 'Meu Perfil', parent: '/' },
  '/components': {
    path: '/components',
    label: 'Componentes',
    parent: '/',
    permission: 'list_component',
  },
  '/components/new': {
    path: '/components/new',
    label: 'Novo Componente',
    parent: '/components',
    permission: 'create_component',
  },
  '/components/:id/edit': {
    path: '/components/:id/edit',
    label: 'Editar Componente',
    parent: '/components',
    permission: 'edit_component',
  },
  '/components/:id': {
    path: '/components/:id',
    label: 'Visualizar Componente',
    parent: '/components',
    permission: 'view_component',
  },
  '/parameters/platform': {
    path: '/parameters/platform',
    label: 'Parâmetros da Plataforma',
    parent: '/',
    permission: 'config_platform_parameters',
  },
  '/parameters/telegestao': {
    path: '/parameters/telegestao',
    label: 'Parâmetros de Telegestão',
    parent: '/',
    permission: 'view_parameters_telemanagement',
  },

  '/map': { path: '/map', label: 'Mapa', parent: '/' },
};
