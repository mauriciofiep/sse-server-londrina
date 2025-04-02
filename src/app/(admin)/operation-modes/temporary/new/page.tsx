'use client';

import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import TemporaryModuleForm from '../components/TemporaryModuleForm';
import { Card } from '~/components/ui';
import { CreateOperationModeTemporarySchema } from '~/validations/operation-mode-temporary';
import { PublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { useRouter } from 'next/navigation';

export default function NewModulePage() {
  const router = useRouter();
  const lightingPoints: PublicLightingPoint[] = [];
  if (!lightingPoints.length) {
    router.push('/');
  }
  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_TEMPORARY_NEW}
      title="Cadastrar modo de operação temporária"
    >
      <Card className="p-4 flex flex-col h-full">
        <TemporaryModuleForm
          schema={CreateOperationModeTemporarySchema}
          lightingPoints={lightingPoints}
        />
      </Card>
    </PageLayout>
  );
}
