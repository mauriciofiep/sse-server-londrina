import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/actions';

interface SaveCancelActionsProps {
  cancelHref: string;
  isPending?: boolean;
}

/**
 * Renderiza botões de "Cancelar" e "Salvar" para uso em formulários.
 * - "Cancelar": LinkButton que redireciona para `cancelHref`.
 * - "Salvar": Button que dispara o submit do formulário.
 */
export function SaveCancelFormActions({ cancelHref, isPending = false }: SaveCancelActionsProps) {
  return (
    <div className="flex justify-end space-x-4 mt-8">
      <LinkButton label="Cancelar" variant="outlineGreen" href={cancelHref} disabled={isPending} />
      <Button type="submit" disabled={isPending}>
        Salvar
      </Button>
    </div>
  );
}
