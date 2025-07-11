import { Button } from '~/components/ui';
import { LinkButton } from '~/components/actions';
import { GroupFormMode } from '~/interfaces/group';

interface FormActionsProps {
  type: GroupFormMode;
  cancelHref?: string;
  editHref?: string;
  onSave: () => void;
  isLoading?: boolean;
}

export function FormActions({
  type,
  cancelHref = '/',
  editHref = '/',
  onSave,
  isLoading = false,
}: FormActionsProps) {
  return (
    <div className="flex justify-end gap-4 py-3">
      <LinkButton
        label={type !== GroupFormMode.VIEW ? 'Cancelar' : 'Voltar'}
        variant="outlineGreen"
        href={cancelHref}
      />
      {type === GroupFormMode.VIEW ? (
        <LinkButton label={'Editar'} variant="default" href={editHref} />
      ) : (
        <Button type="button" onClick={onSave} disabled={isLoading}>
          Salvar
        </Button>
      )}
    </div>
  );
}
