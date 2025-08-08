import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';

/**
 * Retorna os IDs dos módulos de telegestão já vinculados a modos de operação,
 * considerando apenas pontos com múltiplos módulos.
 *
 * Útil para pré-selecionar os checkboxes desses módulos na interface.
 */
export const getSelectedModuleIdsFromMultipleModules = (
  lightingPoints: TemporaryPublicLightingPoint[],
): number[] => {
  return lightingPoints
    .filter((point) => point.remote_management_modules.length > 1)
    .flatMap((point) =>
      point.remote_management_modules
        .filter(
          (module) =>
            Array.isArray(
              module.operating_modes_remote_management_modules_public_lighting_points,
            ) && module.operating_modes_remote_management_modules_public_lighting_points.length > 0,
        )
        .map((module) => module.remote_management_modules_public_lighting_point_id),
    );
};

/**
 * Retorna os IDs dos módulos de telegestão de pontos com módulo único.
 * Sempre são considerados selecionados, independentemente de vínculo.
 *
 * Útil para garantir que esses módulos sejam enviados no modo temporário.
 */
export const getAllSingleModuleIds = (lightingPoints: TemporaryPublicLightingPoint[]): number[] => {
  return lightingPoints
    .filter((point) => point.remote_management_modules.length === 1)
    .flatMap((point) =>
      point.remote_management_modules.map(
        (module) => module.remote_management_modules_public_lighting_point_id,
      ),
    );
};
