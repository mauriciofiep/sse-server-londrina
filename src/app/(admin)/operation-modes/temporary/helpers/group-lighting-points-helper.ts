import {
  LuminaireModel,
  PublicLightingPoint,
  RemoteManagementModule,
} from '~/interfaces/operation-mode-temporary';

export const groupLightingPoints = (data: unknown[]): PublicLightingPoint[] => {
  const result: Record<number, PublicLightingPoint> = {};

  data.forEach((item) => {
    const { public_lighting_point, remote_management_module, luminaire_model } = item as {
      public_lighting_point: PublicLightingPoint;
      remote_management_module: RemoteManagementModule;
      luminaire_model: LuminaireModel;
    };
    const pointId = public_lighting_point.id;

    if (!result[pointId]) {
      result[pointId] = { ...public_lighting_point, remote_management_module: [] };
    }

    const moduleData: RemoteManagementModule = {
      ...remote_management_module,
      luminaire_model,
    };

    result[pointId].remote_management_module.push(moduleData);
  });

  return Object.values(result);
};
