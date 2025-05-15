import { LinkButton } from '~/components/actions';
import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';

interface FormActionsProps {
  type: GroupFormMode;
  cancelHref?: string;
  editHref?: string;
  onSave: () => void;
}

export function FormActions({ type, cancelHref = '/', editHref = '/', onSave }: FormActionsProps) {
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
        <Button type="button" onClick={onSave}>
          Salvar
        </Button>
      )}
    </div>
  );
}
