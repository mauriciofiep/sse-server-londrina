//src/configs/routes.ts

export type StaticRoutes = {
  HOME: string;
  LOGIN: string;
  FORGOT_PASSWORD: string;
  MAP: string;
  PERFIS: string;
  USERS: string;
};

export type DynamicRoutes = {
  RESET_PASSWORD: (token: string, email: string) => string;
  VERIFY_EMAIL: (token: string) => string;
  SEND_VERIFICATION_EMAIL: (email: string) => string;
};

export const ROUTES: StaticRoutes & DynamicRoutes = {
  // Rotas Estáticas
  HOME: '/',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  MAP: '/map',
  PERFIS: '/profiles',
  USERS: '/users',

  // Rotas Dinâmicas
  RESET_PASSWORD: (token: string, email: string) =>
    `/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`,
  VERIFY_EMAIL: (token: string) => `/verify-email?token=${encodeURIComponent(token)}`,
  SEND_VERIFICATION_EMAIL: (email: string) =>
    `/send-verification-email?email=${encodeURIComponent(email)}`,
};
