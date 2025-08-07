import { Button } from '~/components/ui';

interface SelectionControlsProps {
  allSelected: boolean;
  toggleSelectAll: () => void;
  readOnly: boolean;
  hasModules: boolean;
}

export const SelectionControls = ({
  allSelected,
  toggleSelectAll,
  readOnly,
  hasModules,
}: SelectionControlsProps) => {
  return (
    <div className="flex flex-row justify-between items-center mb-3 lg:flex-col lg:justify-center lg:space-y-2 lg:px-2 lg:mb-0">
      <span className="text-nowrap">Direção da luminária</span>
      <div className="">
        <Button
          aria-label={
            allSelected ? 'Desmarcar todas as luminárias' : 'Selecionar todas as luminárias'
          }
          onClick={toggleSelectAll}
          type="button"
          disabled={readOnly || !hasModules}
          className="w-[140px]"
        >
          {allSelected ? 'Desmarcar todos' : 'Selecionar todos'}
        </Button>
      </div>
    </div>
  );
};
