'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { updateSchema } from '~/validations/modules';
import { useModulePage } from '../../contexts/ModulePageContext';
import { ModuleForm } from '../../components/module-form';

export default function EditModulePage() {
  const { module } = useModulePage();

  return (
    <PageLayout routeKey={ROUTES.MODULES_EDIT(module?.id ?? 0)} title="Editar Módulo de Telegestão">
      <ModuleForm module={module!} schema={updateSchema} />
    </PageLayout>
  );
}
