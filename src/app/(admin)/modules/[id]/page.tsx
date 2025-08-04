'use client';

import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { updateSchema } from '~/validations/modules';
import { ModuleForm } from '../components/module-form';
import { useModulePage } from '../contexts/ModulePageContext';

export default function ViewModulePage() {
  const { module } = useModulePage();

  return (
    <PageLayout
      routeKey={ROUTES.MODULES_SHOW(module?.id ?? 0)}
      title="Visualizar Módulo de Telegestão"
    >
      <ModuleForm module={module!} schema={updateSchema} readOnly />
    </PageLayout>
  );
}
