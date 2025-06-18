import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/actions';

interface FormActionsProps {
  readOnly?: boolean;
  isPending?: boolean;
  // Rotas usadas nos botões
  cancelHref?: string;
  backHref?: string;
  editHref?: string;
  // Caso precise de outros textos, rotas, etc. coloque mais props aqui
  submitLabel?: string;
}

export function FormActions({
  readOnly = false,
  isPending = false,
  cancelHref = '/',
  backHref = '/',
  editHref = '/',
  submitLabel = 'Salvar',
}: FormActionsProps) {
  return (
    <div className="flex justify-end space-x-4 mt-4">
      {readOnly ? (
        <>
          <LinkButton label="Editar" variant="outlineGreen" href={editHref} disabled={isPending} />
          <LinkButton
            label="Voltar"
            className="bg-green-600 text-white"
            variant="outline"
            href={backHref}
            disabled={isPending}
          />
        </>
      ) : (
        <>
          <LinkButton
            label="Cancelar"
            variant="outlineGreen"
            href={cancelHref}
            disabled={isPending}
          />
          <Button type="submit" disabled={isPending}>
            {submitLabel}
          </Button>
        </>
      )}
    </div>
  );
}
