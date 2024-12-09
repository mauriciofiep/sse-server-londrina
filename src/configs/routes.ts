//src/configs/routes.ts

export type StaticRoutes = {
  HOME: string;
  LOGIN: string;
  FORGOT_PASSWORD: string;
  MAP: string;
  PROFILES: string;
  PROFILES_NEW: string;
  USERS: string;
};

export type DynamicRoutes = {
  RESET_PASSWORD: (token: string, email: string) => string;
  VERIFY_EMAIL: (token: string) => string;
  SEND_VERIFICATION_EMAIL: (email: string) => string;
  PROFILE_EDIT: (id: number | string) => string;
  PROFILE_SHOW: (id: number | string) => string;
};

export const ROUTES: StaticRoutes & DynamicRoutes = {
  // Rotas Estáticas
  HOME: '/',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  MAP: '/map',
  PROFILES: '/profiles',
  PROFILES_NEW: '/profiles/new',
  USERS: '/users',

  // Rotas Dinâmicas
  RESET_PASSWORD: (token: string, email: string) =>
    `/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`,
  VERIFY_EMAIL: (token: string) => `/verify-email?token=${encodeURIComponent(token)}`,
  SEND_VERIFICATION_EMAIL: (email: string) =>
    `/send-verification-email?email=${encodeURIComponent(email)}`,
  PROFILE_EDIT: (id: number | string) => `/profiles/${encodeURIComponent(id)}/edit`,
  PROFILE_SHOW: (id: number | string) => `/profiles/${encodeURIComponent(id)}`,
};
