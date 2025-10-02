import { useMemo } from 'react';
import { Button } from '~/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import {
  generateYearOptions,
  MODULE_STATUS_FILTER_ALL,
  MODULE_STATUS_FILTER_OPTIONS,
  MONTHS,
} from '~/constants/power-consumption';
import { ConsumptionFormFilters } from '../../interfaces';

interface ConsumptionFiltersProps {
  formFilters: ConsumptionFormFilters;
  onFiltersChange: (filters: ConsumptionFormFilters) => void;
  onFilter: () => void;
  onReset?: () => void;
}

const ConsumptionFilters: React.FC<ConsumptionFiltersProps> = ({
  formFilters,
  onFiltersChange,
  onFilter,
  onReset,
}) => {
  // Gerar anos apenas uma vez
  const years = useMemo(() => generateYearOptions(10), []);

  const handleStartMonthChange = (initial_month: string) => {
    onFiltersChange({
      ...formFilters,
      initial_month,
    });
  };

  const handleStartYearChange = (initial_year: string) => {
    onFiltersChange({
      ...formFilters,
      initial_year,
    });
  };

  const handleEndMonthChange = (final_month: string) => {
    onFiltersChange({
      ...formFilters,
      final_month,
    });
  };

  const handleEndYearChange = (final_year: string) => {
    onFiltersChange({
      ...formFilters,
      final_year,
    });
  };

  const handleStatusChange = (module_status: string) => {
    onFiltersChange({
      ...formFilters,
      module_status:
        module_status === MODULE_STATUS_FILTER_ALL ? undefined : (Number(module_status) as 1 | 0),
    });
  };

  return (
    <div className="flex gap-6 items-end py-3">
      <div className="flex gap-3">
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">Mês inicial</h4>
          <div className="flex items-start gap-2">
            <Select value={formFilters.initial_month} onValueChange={handleStartMonthChange}>
              <SelectTrigger id="startMonth" className="w-[120px]">
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-sm text-muted-foreground py-[8px]">/</span>

            <Select value={formFilters.initial_year} onValueChange={handleStartYearChange}>
              <SelectTrigger id="startYear" className="w-[80px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year.value} value={year.value}>
                    {year.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">Mês final</h4>
          <div className="flex items-start gap-2">
            <Select value={formFilters.final_month} onValueChange={handleEndMonthChange}>
              <SelectTrigger id="endMonth" className="w-[120px]">
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-sm text-muted-foreground py-[8px]">/</span>

            <Select value={formFilters.final_year} onValueChange={handleEndYearChange}>
              <SelectTrigger id="startYear" className="w-[80px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year.value} value={year.value}>
                    {year.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">Status</h4>
          <Select
            value={formFilters.module_status?.toString() ?? MODULE_STATUS_FILTER_ALL}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger id="moduleStatus" className="w-[120px]">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              {MODULE_STATUS_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={onFilter}>Filtrar</Button>
        {onReset && (
          <Button variant="outline" onClick={onReset}>
            Limpar
          </Button>
        )}
      </div>
    </div>
  );
};

export default ConsumptionFilters;
