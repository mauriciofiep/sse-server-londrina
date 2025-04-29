'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { updateSchema } from '~/validations/modules';
import { ModuleForm } from '../components/module-form';
import { useModulePage } from '../contexts/ModulePageContext';

export default function ViewModulePage() {
  const { module } = useModulePage();

  console.log('e agora? ', module);
  return (
    <PageLayout
      routeKey={ROUTES.MODULES_SHOW(module?.id ?? 0)}
      title="Visualizar Módulo de Telegestão"
    >
      <ModuleForm module={module!} schema={updateSchema} readOnly />
    </PageLayout>
  );
}
