'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Modal from '~/components/Modal';
import { Button, LoadingSpinner } from '~/components/ui';
import { CirclePlus } from 'lucide-react';
import { ComponentsProps, DirectionMap } from '~/interfaces/public-lighting-point';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { usePublicLightingPoint } from '../../contexts/public-lighting-point-context';

import { ComponentsTable } from './components/components-table';
import { ComponentModalForm } from './components/component-modal-form';
import { LuminaireView } from './components/component-luminaire-view';
import { Luminaire } from '~/interfaces/luminaires';
import { showComponentsPoint } from '~/app/actions/public-lighting-points';
import { usePointComponent } from '../../contexts/public-lighting-point-component-context';

const MapPositionDirectionPicker = dynamic(
  () => import('../form-components/map-position-direction-picker'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

interface ComponentProps {
  isPending: boolean;
  readOnly: boolean;
}

export default function Components({ isPending, readOnly }: ComponentProps) {
  const { point } = usePublicLightingPoint();
  const {
    components,
    luminairesOptions,
    remoteModulesOptions,
    componentsOptions,
    gatewayOptions,
    selectedComponent,
    setSelectedComponent,
    form,
    selectedType,
    modalFormMode,
    setModalFormMode,
    isLoadingComponentDetails,
    handleDelete,
    handleViewComponent,
    handleEditComponent,
    handleSubmit,
    clearForm,
  } = usePointComponent();

  const luminaires_count =
    components.filter((component) => component.type === 'luminaire').length ?? null;

  console.log(luminaires_count);

  const { showError } = useMessageDialog();
  const [viewingLuminaire, setViewingLuminaire] = useState<Luminaire | null>(null);

  // Estados do modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState<boolean>(false);

  // Handlers
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedComponent(undefined);
    clearForm();
  };

  const handleOpenCreateModal = () => {
    setSelectedComponent(undefined);
    setModalFormMode('create');
    setIsModalOpen(true);
    clearForm();
  };

  const handleViewComponentWrapper = async (item: ComponentsProps) => {
    setSelectedComponent(item);

    // Busca os dados detalhados da luminaria
    if (item.type === 'luminaire') {
      setModalFormMode('view');
      setIsModalOpen(true);
      const result = await showComponentsPoint({
        point_id: point?.id ?? 0,
        type: item.type,
        pivot_id: item.id!,
        mode: 'view',
      });

      if (result.success && result.data) {
        setViewingLuminaire(result.data as Luminaire);
      } else {
        setViewingLuminaire(null);
        showError('Erro', ['Não foi possível carregar os dados da luminária.']);
      }
      clearForm();
    } else {
      const success = await handleViewComponent(item);
      if (success) {
        setIsModalOpen(true);
      } else {
        setSelectedComponent(undefined);
      }
    }
  };

  // Handler ajustado para edição
  const handleEditComponentWrapper = async (item: ComponentsProps) => {
    setSelectedComponent(item);
    const success = await handleEditComponent(item);
    if (success) {
      setIsModalOpen(true);
    } else {
      setSelectedComponent(undefined);
    }
  };

  const isDisabled = readOnly || modalFormMode === 'view';
  const modalTitle =
    modalFormMode === 'create'
      ? 'Cadastrar Componente'
      : modalFormMode === 'update'
        ? 'Editar Componente'
        : 'Visualizar Componente';

  const isModalLoading = isLoadingComponentDetails;
  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Componentes</h3>

      <div className="grid grid-cols-1 md:grid-cols-4 mb-4">
        {/* Se ele for um superpost (point.is_super), eu preciso verificar a quantidade de componnentes do tipo luminaria com a quantidade do (point.luminaire_count), não pode cadastrar mais luminarias que o limit disponivel */}
        <Button
          type="button"
          disabled={
            readOnly ||
            isPending ||
            (point?.is_super && (luminaires_count || 0) >= (point?.luminaires_count || 0))
          }
          onClick={handleOpenCreateModal}
        >
          <CirclePlus /> Adicionar componente
        </Button>
      </div>

      <ComponentsTable
        components={components}
        isPending={isPending}
        readOnly={readOnly}
        onView={handleViewComponentWrapper}
        onEdit={handleEditComponentWrapper}
        onDelete={handleDelete}
      />

      {/* Modal do formulário */}
      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        title={selectedComponent?.type !== 'luminaire' ? modalTitle : ''}
        size={selectedComponent?.type === 'luminaire' && modalFormMode === 'view' ? 'xl' : 'lg'}
        footer={
          modalFormMode === 'view' ? (
            <Button variant="outline" type="button" onClick={handleCloseModal}>
              Fechar
            </Button>
          ) : (
            <>
              <Button variant="outline" type="button" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={isDisabled || isModalLoading}
                onClick={form.handleSubmit(handleSubmit(handleCloseModal))}
              >
                {form.formState.isSubmitting ? 'Salvando...' : 'Salvar'}
              </Button>
            </>
          )
        }
      >
        {isModalLoading ? (
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner />
            <span className="ml-2">{'Carregando dados do componente...'}</span>
          </div>
        ) : modalFormMode === 'view' && selectedComponent?.type === 'luminaire' ? (
          <LuminaireView luminaire={viewingLuminaire!} />
        ) : (
          <ComponentModalForm
            form={form}
            formMode={modalFormMode}
            selectedType={selectedType}
            selectedComponent={selectedComponent}
            isDisabled={isDisabled}
            components={components}
            luminairesOptions={luminairesOptions}
            remoteModulesOptions={remoteModulesOptions}
            componentsOptions={componentsOptions}
            gatewayOptions={gatewayOptions}
            onOpenMapModal={() => setIsMapModalOpen(true)}
          />
        )}
      </Modal>

      {/* Modal do mapa */}
      {point && isMapModalOpen && (
        <Modal
          open={isMapModalOpen}
          onClose={() => setIsMapModalOpen(false)}
          title="Selecione a Localização no Mapa"
          size="xl"
          showCloseButton
          showCloseButtonText="Selecionar"
        >
          <MapPositionDirectionPicker
            lat={parseFloat(point?.latitude)}
            lng={parseFloat(point?.longitude)}
            color={point?.representative_color ?? '#4c5046'}
            direction={form.getValues('direction') as DirectionMap['label']}
            onChange={({ direction }) => {
              form.setValue('direction', direction as DirectionMap['label'], {
                shouldValidate: true,
                shouldTouch: true,
              });
            }}
            showDirection
            readOnly={readOnly}
          />
        </Modal>
      )}
    </>
  );
}
