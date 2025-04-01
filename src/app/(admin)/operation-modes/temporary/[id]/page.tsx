// components/profiles/EditModulePageClient.tsx
'use client';
import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import { Card } from '~/components/ui';
import { UpdateOperationModeTemporarySchema } from '~/validations/operation-mode-temporary';
import { ROUTES } from '~/configs/routes';
import { useOperationModeTemporary } from '~/app/(admin)/operation-modes/contexts/OperationModeTemporaryContext';
import TemporaryModuleForm from '~/app/(admin)/operation-modes/temporary/components/TemporaryModuleForm';

export default function ViewTempraryPage() {
  const { operation_mode, lightingPoints } = useOperationModeTemporary();
  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_TEMPORARY_SHOW(operation_mode?.id ?? 0)}
      title="Visualizar modo de operação temporária"
    >
      <Card className="p-4 flex flex-col h-full">
        <TemporaryModuleForm
          temporary={operation_mode!}
          lightingPoints={lightingPoints}
          schema={UpdateOperationModeTemporarySchema}
          readOnly
        />
      </Card>
    </PageLayout>
  );
}
