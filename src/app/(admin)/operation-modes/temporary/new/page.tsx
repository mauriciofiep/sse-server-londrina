'use client';

import { useEffect, useState, useTransition } from 'react';

import PageLayout from '~/components/layout/PageLayout';
import TemporaryModuleForm from '../components/TemporaryModuleForm';

import { useRouter } from 'next/navigation';
import { showTemporaryPublicLightingPointsAction } from '~/app/actions/operation-modes-temporary';
import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { OperationModeTemporary } from '~/interfaces/operation-mode-temporary';
import { CreateOperationModeTemporarySchema } from '~/validations/operation-mode-temporary';
import TemporaryModePointSelector from '../helpers/temporary-mode-point-selector';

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
          const points = response.data?.filter(
            (point) => point.remote_management_modules.length > 0,
          );

          if (!points || points.length === 0) {
            showError('Pontos sem módulos de telegestão', [
              'Os pontos selecionados não possuem módulos de telegestão cadastrado.',
              'Você será redirecionado para o mapa em 3 segundos...',
            ]);

            // Redireciona após 3 segundos
            setTimeout(() => {
              router.push(ROUTES.MAP);
            }, 3000);
            return;
          }

          setTemporary({
            id: 0,
            description: '',
            functioning_mode: '',
            date_start: '',
            date_end: '',
            time_start: '',
            time_end: '',
            status: 0,
            dimming_periods: [],
            public_lighting_points: points,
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
