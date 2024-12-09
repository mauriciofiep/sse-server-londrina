export const ROUTE_DEFINITIONS: Record<string, { path: string; label: string; parent?: string }> = {
  '/': { path: '/', label: 'Home' },
  '/map': { path: '/map', label: 'Mapa', parent: '/' },
  '/profiles': { path: '/profiles', label: 'Perfis', parent: '/' },
  '/profiles/new': { path: '/profiles/new', label: 'Novo Perfil', parent: '/profiles' },
  '/profiles/:id/edit': { path: '/profiles/:id/edit', label: 'Editar Perfil', parent: '/profiles' },
  '/profiles/:id': { path: '/profiles/:id', label: 'Visualizar Perfil', parent: '/profiles' },
  '/users': { path: '/users', label: 'Usuários', parent: '/' },
  '/login': { path: '/login', label: 'Login' },
  '/forgot-password': { path: '/forgot-password', label: 'Esqueceu a Senha' },
  '/reset-password': { path: '/reset-password', label: 'Redefinir Senha', parent: '/' },
  '/verify-email': { path: '/verify-email', label: 'Verificar E-mail', parent: '/' },
  '/send-verification-email': {
    path: '/send-verification-email',
    label: 'Enviar Verificação de E-mail',
    parent: '/',
  },
};
