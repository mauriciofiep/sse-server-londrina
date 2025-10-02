import { PointInfo } from '../../interfaces/point-info';

export interface ConsumptionModalProps {
  show: boolean;
  pointId: number | null;
  setShow: (data: boolean) => void;
}

export interface ConsumptionFormFilters {
  initial_month?: string;
  initial_year?: string;
  final_month?: string;
  final_year?: string;
  module_status?: 1 | 0;
}

export interface IMonthlyConsumption {
  id: string;
  period: string;
  consumption_kwh: number;
  status: 1 | 0; // 1 - aberto, 0 - fechad0
}

export interface ModuleInfo {
  id: string;
  module_id: number;
  mac: string;
  status: 1 | 0;
  link_period: {
    start_date: string;
    end_date: string | null;
    is_active: boolean;
  };
  monthly_consumption: IMonthlyConsumption[];
}

export interface ConsumptionData {
  public_lighting_point?: PointInfo;
  remote_management_modules?: ModuleInfo[];
}
