import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { ComponentType } from '~/interfaces/components';

interface AddTypeModalProps {
  show: boolean;
  onClose: () => void;
  availableTypes: ComponentType[];
  selectedType: string;
  onTypeChange: (value: string) => void;
  onConfirm: () => void;
  isConfirmDisabled: boolean;
}

export const AddTypeModal = ({
  show,
  onClose,
  availableTypes,
  selectedType,
  onTypeChange,
  onConfirm,
  isConfirmDisabled,
}: AddTypeModalProps) => {
  return (
    <Dialog open={show} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Tipo de Componente</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Selecione o tipo de componente que deseja adicionar:
          </p>
          <Select value={selectedType} onValueChange={onTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um tipo de componente" />
            </SelectTrigger>
            <SelectContent>
              {availableTypes.map((type) => (
                <SelectItem key={type.id} value={type.id.toString()}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onConfirm} disabled={isConfirmDisabled}>
            Adicionar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
