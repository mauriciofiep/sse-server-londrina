import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import TemporaryModuleForm from '../components/TemporaryModuleForm';

export default async function NewModulePage() {
  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_TEMPORARY_NEW}
      title="Cadastrar modo de operação temporária"
    >
      <TemporaryModuleForm />
    </PageLayout>
  );
}
