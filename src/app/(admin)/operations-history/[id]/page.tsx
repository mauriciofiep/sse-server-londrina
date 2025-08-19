import PageLayout from '~/components/layout/PageLayout';
import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import BasicDetailsForm from './components/basic-details-form';

const OperationHistoryViewPage = () => {
  // Exemplo de dados customizados

  return (
    <PageLayout routeKey={ROUTES.OPERATION_HISTORY_SHOW(1)} title="Detalhes do comando">
      <Card className="component-card p-6">
        <BasicDetailsForm type="onOff" data={{}} />
      </Card>
    </PageLayout>
  );
};

export default OperationHistoryViewPage;
