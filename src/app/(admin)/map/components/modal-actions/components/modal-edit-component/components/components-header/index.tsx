import { Plus } from 'lucide-react';
import { Button } from '~/components/ui';

interface ComponentsHeaderProps {
  onAddType: () => void;
  isAddDisabled: boolean;
  isLoading?: boolean;
}

export const ComponentsHeader = ({
  onAddType,
  isAddDisabled,
  isLoading = false,
}: ComponentsHeaderProps) => {
  return (
    <div className="flex-shrink-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">Componentes dos Pontos Selecionados</h3>
        <div className="flex items-center justify-between">
          <Button
            type="button"
            size="sm"
            onClick={onAddType}
            className="flex items-center gap-2"
            disabled={isAddDisabled || isLoading}
          >
            <Plus size={16} />
            Adicionar tipo de componente
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700 pb-2 border-b mb-2">
        <div className="col-span-3">Tipo</div>
        <div className="col-span-7">Componente</div>
        <div className="col-span-2 text-center">Operações</div>
      </div>
    </div>
  );
};
