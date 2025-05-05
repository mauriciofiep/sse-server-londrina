'use client';

import { useEffect, useState, useTransition } from 'react';

import PageLayout from '~/components/layout/PageLayout';
import TemporaryModuleForm from '../components/TemporaryModuleForm';

import { ROUTES } from '~/configs/routes';
import { Card } from '~/components/ui';
import { CreateOperationModeTemporarySchema } from '~/validations/operation-mode-temporary';
import {
  OperationModeTemporary,
  TemporaryPublicLightingPoint,
} from '~/interfaces/operation-mode-temporary';
import { useRouter } from 'next/navigation';
import TemporaryModePointSelector from '../helpers/temporary-mode-point-selector';
import { showTemporaryPublicLightingPointsAction } from '~/app/actions/operation-modes-temporary';
import { useMessageDialog } from '~/contexts/MessageDialogContext';

export default function NewTemporaryModePage() {
  const router = useRouter();
  const lightingPointIds = TemporaryModePointSelector.get();

  const { showError } = useMessageDialog();
  const [, startTransition] = useTransition();

  const [temporary, setTemporary] = useState<OperationModeTemporary | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isLoading) return;
    if (lightingPointIds.length === 0) {
      router.push(ROUTES.OPERATION_MODES_TEMPORARY);
      return;
    }

    startTransition(async () => {
      try {
        const response = await showTemporaryPublicLightingPointsAction(lightingPointIds);
        if (response.success) {
          setTemporary({
            id: 0,
            description: '',
            functioning_mode: '',
            date_turn_on: '',
            date_turn_off: '',
            time_turn_on: '',
            time_turn_off: '',
            status: 0,
            dimming_periods: [],
            public_lighting_points: response.data as TemporaryPublicLightingPoint[],
          });
        } else {
          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        }
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar os dados.']);
      } finally {
        setIsLoading(false);
      }
    });
  }, [isLoading, lightingPointIds, router, showError]);

  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_TEMPORARY_NEW}
      title="Cadastrar modo de operação temporária"
    >
      <Card className="p-4 flex flex-col h-full">
        <TemporaryModuleForm schema={CreateOperationModeTemporarySchema} temporary={temporary} />
      </Card>
    </PageLayout>
  );
}
