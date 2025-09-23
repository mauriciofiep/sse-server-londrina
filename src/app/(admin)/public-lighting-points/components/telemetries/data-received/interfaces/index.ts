import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PointTelemetryReceivedData,
  PointTelemetryReceivedFilters,
} from '~/interfaces/public-lighting-point';

export interface PointInfo {
  id: number;
  tag: string;
  point_type: string;
  region: string;
  full_address: string;
  group: string;
}

export interface FormFilters {
  mac: string;
  start_date: string;
  end_date: string;
}

export interface TelemetryData {
  data: PointTelemetryReceivedData[];
  pointInfo: PointInfo | undefined;
  availableMacs: string[];
  loading: boolean;
  meta: PaginationMeta | null;
  links: PaginationLinks | null;
  formFilters: FormFilters;
  appliedFilters: PointTelemetryReceivedFilters;
}

export interface TelemetryActions {
  setFormFilters: React.Dispatch<React.SetStateAction<FormFilters>>;
  setAppliedFilters: React.Dispatch<React.SetStateAction<PointTelemetryReceivedFilters>>;
  handleFilter: () => void;
  resetFilters: () => void;
  refetch: () => void;
}

export interface DataReceivedModalProps {
  show: boolean;
  pointId: number | null;
  setShow: (data: boolean) => void;
}
