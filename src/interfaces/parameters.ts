// src/interfaces/parameters.ts

export interface PlatformParameters {
  id: number;
  max_selection_points: number; // 300
  min_points_for_theft_alert: number; // 3
  min_points_for_anomaly: number; // 5
  max_temp_operation_time: number; // 10
  max_command_duration: number; // 14
  max_connection_loss_time: number; // 86400
  proximity_radius: number; // 350

  light_on_time: string; // "18:00"
  light_off_time: string; // "06:00"
  consider_daylight_saving: boolean; // false
  daylight_saving_start: string; // null
  daylight_saving_end: string; // null
  light_on_time_summer: string; // ou summer_light_on_time
  light_off_time_summer: string; // ...

  manage_anomalies: boolean;
  manage_alerts: boolean;
}

export interface GetPlatformParametersResponseData {
  message?: string;
  data?: PlatformParameters[];
}

export interface UpsertPlatformParametersResponse {
  message?: string;
  data?: PlatformParameters;
}

export interface EditPlatformParametersFormProps {
  initialData: PlatformParameters;
}
