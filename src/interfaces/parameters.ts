// src/interfaces/parameters.ts

export interface PlatformParameters {
  id: number;
  max_selection_points: number;
  min_points_for_theft_alert: number;
  min_points_for_anomaly: number;
  max_temp_operation_time: number;
  max_command_duration: number;
  max_connection_loss_time: number;
  max_modules_firmware_test: number;
  proximity_radius: number;
  time_consider_on_day: number;
  time_consider_off_day: number;
  light_on_time: string;
  light_off_time: string;
  consider_daylight_saving: boolean;
  daylight_saving_start: Date | null;
  daylight_saving_end: Date | null;
  light_on_time_summer: string | null;
  light_off_time_summer: string | null;
  manage_anomalies: boolean;
  manage_alerts: boolean;
  off_power_min: number;
  off_power_max: number;
  on_power_min: number;
  on_power_max: number;
}

export interface EditPlatformParametersFormProps {
  initialData: PlatformParameters;
}
