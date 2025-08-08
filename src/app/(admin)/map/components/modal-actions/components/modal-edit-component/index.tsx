import { useEffect, useState } from 'react';
import Modal from '~/components/Modal';
import { Button } from '~/components/ui';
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
  points: ModalPoint[];
}

export const ModalEditComponent = ({ show, setShow, points }: ModalEditComponentProps) => {
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [selectedNewType, setSelectedNewType] = useState('');

  const {
    isOpen: showPasswordModal,
    closeModal: closePasswordModal,
    password,
    error: passwordError,
    isLoading: isPasswordLoading,
    openModal: openPasswordModal,
    updatePassword,
    validateAndSubmit,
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

  const handleSave = () => {
    const hasChanges = componentTypes.some((type) => type.selectedComponentId);

    if (!hasChanges) {
      setShow(false);
      return;
    }
    openPasswordModal();
  };

  const handlePasswordConfirm = async (password: string) => {
    try {
      const { selectedComponents, componentIds } =
        ComponentTransformers.prepareComponentsForSave(componentTypes);

      console.log('Salvando alterações:', {
        pointIds: points.map((p) => parseInt(p.id, 10)),
        password: password, // In real implementation, this should be hashed
        componentIds: componentIds,
        selectedComponents: selectedComponents,
      });

      // Close modals and reset state
      closePasswordModal();
      setShow(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      // setPasswordError('Erro ao processar solicitação');
    }
  };

  useEffect(() => {
    fetchAvailableTypes();
  }, [fetchAvailableTypes]);

  // Load existing components when modal opens and has points
  useEffect(() => {
    if (show && points.length > 0) {
      loadExistingComponents(points, setExistingComponentTypes);
    } else if (!show) {
      // Reset state when modal closes
      resetComponentTypes();
      setShowAddTypeModal(false);
      setSelectedNewType('');
    }
  }, [show, points, resetComponentTypes, loadExistingComponents, setExistingComponentTypes]);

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
          <SelectedPointsList points={points} />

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
