//src/configs/routes.ts

export type StaticRoutes = {
  HOME: string;
  UNAUTHORIZED: string;
  LOGIN: string;
  FORGOT_PASSWORD: string;
  MAP: string;
  PROFILES: string;
  PROFILES_NEW: string;
  USERS: string;
  USERS_NEW: string;
  USERS_ME: string;
  COMPONENTS: string;
  COMPONENTS_NEW: string;
  LUMINAIRES: string;
  LUMINAIRES_NEW: string;
  GATEWAYS: string;
  GATEWAYS_NEW: string;
  MODULES: string;
  MODULES_NEW: string;
  PARAMETERS_PLATFORMA: string;
  PARAMETERS_TELEMANAGEMENT: string;
  PARAMETERS_TELEMANAGEMENT_NEW: string;
  OPERATION_MODES_STANDARD: string;
  OPERATION_MODES_STANDARD_NEW: string;
  OPERATION_MODES_TEMPORARY: string;
  OPERATION_MODES_TEMPORARY_NEW: string;
  ALERTS: string;
  OCCURRENCES: string;
  PUBLIC_LIGHTING_POINTS: string;
  PUBLIC_LIGHTING_POINTS_NEW: string;
  PUBLIC_LIGHTING_POINTS_IMPORT: string;
  GROUPS: string;
  GROUPS_NEW: string;
  PENDING_PARAMETERS: string;
  REPORTS_MEASUREMENTS: string;
  REPORTS_QUANTITATIVE: string;
  OPERATION_HISTORY: string;
  FIRMWARE: string;
  FIRMWARE_NEW: string;
  FIRMWARE_TEST: string;
  FIRMWARE_TEST_NEW: string;
  FIRMWARE_UPDATE: string;
  FIRMWARE_UPDATE_NEW: string;
};

export type DynamicRoutes = {
  RESET_PASSWORD: (token: string, email: string) => string;
  VERIFY_EMAIL: (token: string) => string;
  SEND_VERIFICATION_EMAIL: (email: string) => string;
  PROFILES_EDIT: (id: number | string) => string;
  PROFILES_SHOW: (id: number | string) => string;
  USERS_EDIT: (id: number | string) => string;
  USERS_SHOW: (id: number | string) => string;
  COMPONENTS_EDIT: (id: number | string) => string;
  COMPONENTS_SHOW: (id: number | string) => string;
  LUMINAIRES_EDIT: (id: number | string) => string;
  LUMINAIRES_SHOW: (id: number | string) => string;
  GATEWAYS_EDIT: (id: number | string) => string;
  GATEWAYS_SHOW: (id: number | string) => string;
  MODULES_EDIT: (id: number | string) => string;
  MODULES_SHOW: (id: number | string) => string;
  OPERATION_MODES_STANDARD_EDIT: (id: number | string) => string;
  OPERATION_MODES_STANDARD_SHOW: (id: number | string) => string;
  OPERATION_MODES_TEMPORARY_EDIT: (id: number | string) => string;
  OPERATION_MODES_TEMPORARY_SHOW: (id: number | string) => string;
  PARAMETERS_TELEMANAGEMENT_EDIT: (id: number | string) => string;
  PARAMETERS_TELEMANAGEMENT_SHOW: (id: number | string) => string;
  ALERTS_SHOW: (id: number | string) => string;
  OCCURRENCES_SHOW: (id: number | string) => string;
  GROUPS_NEW_SUBGROUP: (id: number | string) => string;
  GROUPS_EDIT: (id: number | string) => string;
  GROUPS_SHOW: (id: number | string) => string;
  PUBLIC_LIGHTING_POINTS_SHOW: (id: number | string) => string;
  PUBLIC_LIGHTING_POINTS_EDIT: (id: number | string) => string;
  OPERATION_HISTORY_SHOW: (id: number | string) => string;
  FIRMWARE_TEST_SHOW: (id: number | string) => string;
  FIRMWARE_UPDATE_SHOW: (id: number | string) => string;
};

export const ROUTES: StaticRoutes & DynamicRoutes = {
  // Rotas Estáticas
  HOME: '/',
  UNAUTHORIZED: '/unauthorized',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  MAP: '/map',
  PROFILES: '/profiles',
  PROFILES_NEW: '/profiles/new',
  USERS: '/users',
  USERS_NEW: '/users/new',
  USERS_ME: '/me',
  COMPONENTS: '/components',
  COMPONENTS_NEW: '/components/new',
  LUMINAIRES: '/luminaires',
  LUMINAIRES_NEW: '/luminaires/new',
  GATEWAYS: '/gateways',
  GATEWAYS_NEW: '/gateways/new',
  MODULES: '/modules',
  MODULES_NEW: '/modules/new',
  PARAMETERS_PLATFORMA: '/parameters/platform',
  PARAMETERS_TELEMANAGEMENT: '/parameters/telemanagement',
  PARAMETERS_TELEMANAGEMENT_NEW: '/parameters/telemanagement/new',
  OPERATION_MODES_STANDARD: '/operation-modes/standard',
  OPERATION_MODES_STANDARD_NEW: '/operation-modes/standard/new',
  OPERATION_MODES_TEMPORARY: '/operation-modes/temporary',
  OPERATION_MODES_TEMPORARY_NEW: '/operation-modes/temporary/new',
  ALERTS: '/alerts',
  OCCURRENCES: '/occurrences',
  PUBLIC_LIGHTING_POINTS: '/public-lighting-points',
  PUBLIC_LIGHTING_POINTS_NEW: '/public-lighting-points/new',
  PUBLIC_LIGHTING_POINTS_IMPORT: '/public-lighting-points/import',
  GROUPS: '/groups',
  GROUPS_NEW: '/groups/new',
  PENDING_PARAMETERS: '/pending-parameters',
  REPORTS_MEASUREMENTS: '/reports/measurements',
  REPORTS_QUANTITATIVE: '/reports/quantitative',
  OPERATION_HISTORY: '/operations-history',
  FIRMWARE: '/firmware',
  FIRMWARE_NEW: '/firmware/new',
  FIRMWARE_TEST: '/firmware-test',
  FIRMWARE_TEST_NEW: '/firmware-test/new',
  FIRMWARE_UPDATE: '/firmware-update',
  FIRMWARE_UPDATE_NEW: '/firmware-update/new',

  // Rotas Dinâmicas
  RESET_PASSWORD: (token: string, email: string) =>
    `/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`,
  VERIFY_EMAIL: (token: string) => `/verify-email?token=${encodeURIComponent(token)}`,
  SEND_VERIFICATION_EMAIL: (email: string) =>
    `/send-verification-email?email=${encodeURIComponent(email)}`,
  PROFILES_EDIT: (id: number | string) => `/profiles/${encodeURIComponent(id)}/edit`,
  PROFILES_SHOW: (id: number | string) => `/profiles/${encodeURIComponent(id)}`,
  USERS_EDIT: (id: number | string) => `/users/${encodeURIComponent(id)}/edit`,
  USERS_SHOW: (id: number | string) => `/users/${encodeURIComponent(id)}`,
  COMPONENTS_EDIT: (id: number | string) => `/components/${encodeURIComponent(id)}/edit`,
  COMPONENTS_SHOW: (id: number | string) => `/components/${encodeURIComponent(id)}`,
  LUMINAIRES_EDIT: (id: number | string) => `/luminaires/${encodeURIComponent(id)}/edit`,
  LUMINAIRES_SHOW: (id: number | string) => `/luminaires/${encodeURIComponent(id)}`,
  GATEWAYS_EDIT: (id: number | string) => `/gateways/${encodeURIComponent(id)}/edit`,
  GATEWAYS_SHOW: (id: number | string) => `/gateways/${encodeURIComponent(id)}`,
  MODULES_EDIT: (id: number | string) => `/modules/${encodeURIComponent(id)}/edit`,
  MODULES_SHOW: (id: number | string) => `/modules/${encodeURIComponent(id)}`,
  OPERATION_MODES_STANDARD_EDIT: (id: number | string) =>
    `/operation-modes/standard/${encodeURIComponent(id)}/edit`,
  OPERATION_MODES_STANDARD_SHOW: (id: number | string) =>
    `/operation-modes/standard/${encodeURIComponent(id)}`,
  OPERATION_MODES_TEMPORARY_EDIT: (id: number | string) =>
    `/operation-modes/temporary/${encodeURIComponent(id)}/edit`,
  OPERATION_MODES_TEMPORARY_SHOW: (id: number | string) =>
    `/operation-modes/temporary/${encodeURIComponent(id)}`,
  PARAMETERS_TELEMANAGEMENT_EDIT: (id: number | string) =>
    `/parameters/telemanagement/${encodeURIComponent(id)}/edit`,
  PARAMETERS_TELEMANAGEMENT_SHOW: (id: number | string) =>
    `/parameters/telemanagement/${encodeURIComponent(id)}`,
  ALERTS_SHOW: (id: number | string) => `/alerts/${encodeURIComponent(id)}`,
  OCCURRENCES_SHOW: (id: number | string) => `/occurrences/${encodeURIComponent(id)}`,
  GROUPS_NEW_SUBGROUP: (id: number | string) => `/groups/new/${encodeURIComponent(id)}`,
  GROUPS_EDIT: (id: number | string) => `/groups/${encodeURIComponent(id)}/edit`,
  GROUPS_SHOW: (id: number | string) => `/groups/${encodeURIComponent(id)}`,
  PUBLIC_LIGHTING_POINTS_SHOW: (id: number | string) =>
    `/public-lighting-points/${encodeURIComponent(id)}`,
  PUBLIC_LIGHTING_POINTS_EDIT: (id: number | string) =>
    `/public-lighting-points/${encodeURIComponent(id)}/edit`,
  OPERATION_HISTORY_SHOW: (id: number | string) => `/operations-history/${encodeURIComponent(id)}`,
  FIRMWARE_TEST_SHOW: (id: number | string) => `/firmware-test/${encodeURIComponent(id)}`,
  FIRMWARE_UPDATE_SHOW: (id: number | string) => `/firmware-update/${encodeURIComponent(id)}`,
};
