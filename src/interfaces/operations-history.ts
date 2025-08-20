import { DefaultFiltersProps } from './default-filters-props';

export interface OperationsHistoryProps {
  id: number;
  dateTime: string;
  user: { id: number; name: string };
  operation: string;
}

export interface OperationsHistoryFiltersProps extends DefaultFiltersProps {
  startDate?: string;
  endDate?: string;
  user?: string;
  operation?: string;
}
