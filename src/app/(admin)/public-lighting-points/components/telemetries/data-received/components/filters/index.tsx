import { SelectFilter } from '~/components/SelectFilter';
import { Button, Input, Label } from '~/components/ui';
import { FormFilters } from '../../interfaces';

interface TelemetryFiltersProps {
  formFilters: FormFilters;
  availableMacs: string[];
  onFiltersChange: (filters: FormFilters) => void;
  onFilter: () => void;
  onReset?: () => void;
}

const TelemetryFilters: React.FC<TelemetryFiltersProps> = ({
  formFilters,
  availableMacs,
  onFiltersChange,
  onFilter,
  onReset,
}) => {
  const handleMacChange = (mac: string) => {
    onFiltersChange({
      ...formFilters,
      mac,
    });
  };

  const handleStartDateChange = (start_date: string) => {
    onFiltersChange({
      ...formFilters,
      start_date,
    });
  };

  const handleEndDateChange = (end_date: string) => {
    onFiltersChange({
      ...formFilters,
      end_date,
    });
  };

  return (
    <div className="flex gap-4 p-2 items-end">
      <div className="w-[300px]">
        <SelectFilter
          label="Módulo IP"
          value={formFilters.mac}
          onChange={handleMacChange}
          options={[
            { label: 'Todos', value: '0' },
            ...availableMacs.map((mac) => ({
              label: `Módulo IP - ${mac}`,
              value: mac,
            })),
          ]}
          defaultValue="0"
          responsive
        />
      </div>

      <div className="w-[150px]">
        <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="startDate">
          Periodo inicial
        </Label>
        <Input
          id="startDate"
          type="date"
          placeholder="Periodo inicial"
          value={formFilters.start_date}
          onChange={(e) => handleStartDateChange(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="w-[150px]">
        <Label className="block text-sm font-medium mb-1 text-nowrap" htmlFor="endDate">
          Periodo final
        </Label>
        <Input
          id="endDate"
          type="date"
          placeholder="Periodo final"
          value={formFilters.end_date}
          onChange={(e) => handleEndDateChange(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="flex gap-2">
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

export default TelemetryFilters;
