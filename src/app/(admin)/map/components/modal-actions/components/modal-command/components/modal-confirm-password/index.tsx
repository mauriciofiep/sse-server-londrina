import { UseFormReturn } from 'react-hook-form';
import Modal from '~/components/Modal';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
} from '~/components/ui';
import { CommandSendFormData } from '~/validations/commands';

const ModalConfirmPassword = ({
  show,
  isPending,
  form,
  setShow,
  onSubmit,
}: {
  show: boolean;
  isPending: boolean;
  form: UseFormReturn<CommandSendFormData>;
  setShow: (data: boolean) => void;
  onSubmit: () => void;
}) => {
  return (
    <Modal
      open={show}
      title="Atenção"
      size="md"
      onClose={() => setShow(false)}
      footer={
        <div className="flex gap-4">
          <Button variant="outlineGreen" onClick={() => setShow(false)}>
            Voltar
          </Button>
          <Button variant="default" onClick={onSubmit} disabled={isPending}>
            Confirmar
          </Button>
        </div>
      }
    >
      <>
        <Form {...form}>
          <form className="space-y-6">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <Label htmlFor="password">Para prosseguir, inform a sua senha.*</Label>
                  <FormControl>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Digite sua senha"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </>
    </Modal>
  );
};

export default ModalConfirmPassword;
