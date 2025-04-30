'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { createSchema } from '~/validations/modules';
import { ModuleForm } from '../components/module-form';

export default function NewModulePage() {
  return (
    <PageLayout routeKey={ROUTES.MODULES_NEW} title="Cadastrar Módulo de Telegestão">
      <ModuleForm schema={createSchema} />
    </PageLayout>
  );
}
