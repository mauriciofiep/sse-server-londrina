import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { storeBulkPointEdit } from '~/app/actions/public-lighting-points';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { bulkEditPointsFormData, bulkEditPointsSchema } from '~/validations/public-lighting-point';
import { SelectedPointsList } from '../selected-point-list';
import { AddTypeModal } from './components/add-type-modal';
import { ComponentTypeList } from './components/component-type-list';
import { ComponentsHeader } from './components/components-header';
import { PasswordConfirmationModal } from './components/password-modal';
import { useComponentTypes } from './hooks/use-component-types';
import { useExistingComponents } from './hooks/use-existing-components';
import { usePasswordModal } from './hooks/use-password-modal';
import { ComponentTransformers } from './utils/component-transformers';

// interface provisória
export interface ModalPoint {
  id: string;
  tag: string;
}

interface ModalEditComponentProps {
  show: boolean;
  setShow: (data: boolean) => void;
  seShowModalAction: (data: boolean) => void;
  points: ModalPoint[];
}

export const ModalEditComponent = ({
  show,
  setShow,
  points,
  seShowModalAction,
}: ModalEditComponentProps) => {
  const { showError, showSuccess } = useMessageDialog();

  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [selectedNewType, setSelectedNewType] = useState('');

  // Filtra pontos únicos baseado no ID
  const uniquePoints = useMemo(
    () => points.filter((point, index, self) => self.findIndex((p) => p.id === point.id) === index),
    [points],
  );

  const form = useForm<bulkEditPointsFormData>({
    resolver: zodResolver(bulkEditPointsSchema),
    defaultValues: {
      components: [],
      public_lighting_points: uniquePoints.map((p) => parseInt(p.id, 10)),
      password: undefined,
    },
  });

  const {
    isOpen: showPasswordModal,
    closeModal: closePasswordModal,
    password,
    error: passwordError,
    isLoading: isPasswordLoading,
    openModal: openPasswordModal,
    updatePassword,
    validateAndSubmit,
    setPasswordError,
  } = usePasswordModal();

  const {
    componentTypes,
    // availableTypes,
    fetchAvailableTypes,
    getAvailableTypes,
    addComponentType,
    removeComponentType,
    updateComponentSelection,
    resetComponentTypes,
    setExistingComponentTypes,
  } = useComponentTypes();

  const { isLoading: isLoadingExistingComponents, loadExistingComponents } =
    useExistingComponents();

  const handleAddComponentType = () => {
    setShowAddTypeModal(true);
  };

  const handleConfirmAddType = async () => {
    if (selectedNewType) {
      await addComponentType(selectedNewType);
      setSelectedNewType('');
      setShowAddTypeModal(false);
    }
  };

  const handleCancelAddType = () => {
    setShowAddTypeModal(false);
    setSelectedNewType('');
  };

  const handleSave = async () => {
    // Preparar componentes para validação
    const { componentIds } = ComponentTransformers.prepareComponentsForSave(componentTypes);
    form.setValue('components', componentIds);

    // Validar apenas o campo components
    const isComponentsValid = await form.trigger('components');

    if (!isComponentsValid) {
      return;
    }

    openPasswordModal();
  };

  const handlePasswordConfirm = async (password: string) => {
    try {
      form.setValue('password', password);

      const isValid = await form.trigger();

      if (!isValid) {
        console.log('Deu erro:');
        return;
      }

      console.log('Payload validado com sucesso:', form.getValues());

      const response = await storeBulkPointEdit(form.getValues());

      if (!response.success) {
        const passwordErrors = response?.errors?.password;
        if (passwordErrors && passwordErrors.length > 0) {
          setPasswordError(passwordErrors[0]);
        } else {
          showError('Erro', [response.error || 'Erro ao processar solicitação']);
        }

        return;
      }

      showSuccess('Sucesso', ['Edição em massa realizada com sucesso.']);

      closePasswordModal();
      setShow(false);
      seShowModalAction(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setPasswordError('Erro ao processar solicitação');
    }
  };

  useEffect(() => {
    fetchAvailableTypes();
  }, [fetchAvailableTypes]);

  // Load existing components when modal opens and has points
  useEffect(() => {
    if (show && uniquePoints.length > 0) {
      loadExistingComponents(uniquePoints, setExistingComponentTypes);
    } else if (!show) {
      // Reset state when modal closes
      resetComponentTypes();
      setShowAddTypeModal(false);
      setSelectedNewType('');
      form.clearErrors();
    }
  }, [
    show,
    uniquePoints,
    resetComponentTypes,
    loadExistingComponents,
    setExistingComponentTypes,
    form,
  ]);

  return (
    <>
      <Modal
        open={show}
        onClose={() => setShow(false)}
        title="Alteração em massa nos Pontos IP"
        size="xl"
        footer={
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShow(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleSave}>
              Salvar
            </Button>
          </div>
        }
      >
        <div className="h-[80vh] flex flex-col">
          <SelectedPointsList points={uniquePoints} />

          <div className="flex-1 flex flex-col min-h-0">
            <ComponentsHeader
              onAddType={handleAddComponentType}
              isAddDisabled={getAvailableTypes().length === 0}
              isLoading={isLoadingExistingComponents}
            />

            <ComponentTypeList
              componentTypes={componentTypes}
              onComponentChange={updateComponentSelection}
              onRemove={removeComponentType}
              isLoading={isLoadingExistingComponents}
              errors={form.formState.errors.components?.message}
            />
          </div>
        </div>
      </Modal>

      {/* Add Type Modal */}
      <AddTypeModal
        show={showAddTypeModal}
        onClose={handleCancelAddType}
        availableTypes={getAvailableTypes()}
        selectedType={selectedNewType}
        onTypeChange={setSelectedNewType}
        onConfirm={handleConfirmAddType}
        isConfirmDisabled={!selectedNewType}
      />

      {/* Password Confirmation Modal */}
      <PasswordConfirmationModal
        isOpen={showPasswordModal}
        password={password}
        error={passwordError}
        isLoading={isPasswordLoading}
        onPasswordChange={updatePassword}
        onConfirm={() => validateAndSubmit(handlePasswordConfirm)}
        onCancel={closePasswordModal}
      />
    </>
  );
};
