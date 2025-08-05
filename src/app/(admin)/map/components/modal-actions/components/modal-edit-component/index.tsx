import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getBulkPointsComponents, listComponentsByType, listTypes } from '~/app/actions/components';
import Modal from '~/components/Modal';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { Component, ComponentType } from '~/interfaces/components';
import { AddTypeModal } from './AddTypeModal';

interface Point {
  id: string;
  tag: string;
}

interface UnifiedComponentType {
  id: number;
  name: string;
  status: number;
  selectedComponentId?: string;
  availableComponents?: Component[];
  isLoadingComponents?: boolean;
  isFromExistingPoints?: boolean;
}

export const ModalEditComponent = ({
  show,
  setShow,
  points,
}: {
  show: boolean;
  setShow: (data: boolean) => void;
  points: Point[];
}) => {
  const [componentTypes, setComponentTypes] = useState<UnifiedComponentType[]>([]);
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [selectedNewType, setSelectedNewType] = useState('');
  const [availableTypes, setAvailableTypes] = useState<ComponentType[]>([]);
  const [isLoadingExistingComponents, setIsLoadingExistingComponents] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const getAvailableTypes = () => {
    const usedTypeNames = componentTypes.map((type) => type.name);
    return availableTypes.filter((type) => !usedTypeNames.includes(type.name));
  };

  const handleAddComponentType = () => {
    setShowAddTypeModal(true);
  };

  const handleConfirmAddType = async () => {
    if (selectedNewType) {
      const selectedType = availableTypes.find((type) => type.id.toString() === selectedNewType);
      if (selectedType) {
        const newType: UnifiedComponentType = {
          id: selectedType.id,
          name: selectedType.name,
          status: selectedType.status,
          selectedComponentId: '',
          availableComponents: [],
          isLoadingComponents: true,
          isFromExistingPoints: false,
        };
        setComponentTypes([...componentTypes, newType]);
        setSelectedNewType('');
        setShowAddTypeModal(false);

        // Carregar componentes para este tipo
        try {
          const response = await listComponentsByType(selectedType.id);
          if (response.data) {
            setComponentTypes((prev) =>
              prev.map((type) =>
                type.id === newType.id
                  ? { ...type, availableComponents: response.data, isLoadingComponents: false }
                  : type,
              ),
            );
          }
        } catch (error) {
          console.error('Erro ao carregar componentes:', error);
          setComponentTypes((prev) =>
            prev.map((type) =>
              type.id === newType.id ? { ...type, isLoadingComponents: false } : type,
            ),
          );
        }
      }
    }
  };

  const handleCancelAddType = () => {
    setShowAddTypeModal(false);
    setSelectedNewType('');
  };

  const handleRemoveComponentType = (id: number) => {
    setComponentTypes(componentTypes.filter((type) => type.id !== id));
  };

  const handleComponentChange = (typeId: number, componentId: string) => {
    // Ignore the "no-components" placeholder value
    if (componentId === 'no-components') return;

    setComponentTypes(
      componentTypes.map((type) =>
        type.id === typeId ? { ...type, selectedComponentId: componentId } : type,
      ),
    );
  };

  const handleSave = () => {
    // Check if there are any changes to save
    const hasChanges = componentTypes.some((type) => type.selectedComponentId);

    if (!hasChanges) {
      setShow(false);
      return;
    }

    // Open password confirmation modal
    setShowPasswordModal(true);
  };

  const handlePasswordConfirm = async () => {
    if (!password.trim()) {
      setPasswordError('Senha é obrigatória');
      return;
    }

    try {
      // TODO: Replace with real authentication check
      // const isValidPassword = await validatePassword(password);
      // if (!isValidPassword) {
      //   setPasswordError('Senha incorreta');
      //   return;
      // }

      // Get all components with selected values from unified array
      const allSelectedComponents = componentTypes
        .filter((type) => type.selectedComponentId)
        .map((type) => {
          const selectedComponent = type.availableComponents?.find(
            (comp) => comp.id.toString() === type.selectedComponentId,
          );
          return {
            typeId: type.id.toString(),
            typeName: type.name,
            componentId: type.selectedComponentId,
            componentName: selectedComponent?.name,
            componentTypeId: type.id,
            action: type.isFromExistingPoints ? 'update' : 'create',
          };
        });

      const componentIds = allSelectedComponents.map((comp) => parseInt(comp.componentId!, 10));

      console.log('Salvando alterações:', {
        pointIds: points.map((p) => parseInt(p.id, 10)),
        password: password, // In real implementation, this should be hashed
        componentIds: componentIds,
        selectedComponents: allSelectedComponents,
      });

      // Close modals and reset state
      setShowPasswordModal(false);
      setPassword('');
      setPasswordError('');
      setShow(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setPasswordError('Erro ao processar solicitação');
    }
  };

  const handlePasswordCancel = () => {
    setShowPasswordModal(false);
    setPassword('');
    setPasswordError('');
  };

  // Load available types on mount
  useEffect(() => {
    const fetchAvailableComponentTypes = async () => {
      const response = await listTypes();
      if (response.data) {
        setAvailableTypes(response.data);
      }
    };

    fetchAvailableComponentTypes();
  }, []);

  // Load existing components when modal opens and has points
  useEffect(() => {
    if (show && points.length > 0) {
      const fetchExistingComponents = async () => {
        setIsLoadingExistingComponents(true);
        try {
          const pointIds = points.map((point) => parseInt(point.id, 10));
          const response = await getBulkPointsComponents(pointIds);

          if (response.data) {
            const existingTypes: UnifiedComponentType[] = response.data.map((type) => ({
              ...type,
              selectedComponentId: '',
              availableComponents: [],
              isLoadingComponents: false,
              isFromExistingPoints: true,
            }));
            setComponentTypes(existingTypes);

            // Load components for each existing type
            existingTypes.forEach(async (type) => {
              try {
                setComponentTypes((prev) =>
                  prev.map((t) => (t.id === type.id ? { ...t, isLoadingComponents: true } : t)),
                );

                const componentsResponse = await listComponentsByType(type.id);
                if (componentsResponse.data) {
                  setComponentTypes((prev) =>
                    prev.map((t) =>
                      t.id === type.id
                        ? {
                            ...t,
                            availableComponents: componentsResponse.data,
                            isLoadingComponents: false,
                          }
                        : t,
                    ),
                  );
                }
              } catch (error) {
                console.error(`Erro ao carregar componentes para tipo ${type.name}:`, error);
                setComponentTypes((prev) =>
                  prev.map((t) => (t.id === type.id ? { ...t, isLoadingComponents: false } : t)),
                );
              }
            });
          }
        } catch (error) {
          console.error('Erro ao buscar componentes existentes:', error);
        } finally {
          setIsLoadingExistingComponents(false);
        }
      };

      fetchExistingComponents();
    } else if (!show) {
      // Reset state when modal closes
      setComponentTypes([]);
      setShowAddTypeModal(false);
      setSelectedNewType('');
    }
  }, [show, points]);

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
          <div className="flex-shrink-0 mb-6">
            <h3 className="text-base font-semibold py-1 mb-4">Pontos IP selecionados</h3>
            <div className="text-sm text-gray-600 mb-2">Etiqueta do Ponto IP</div>
            <div className="grid grid-cols-5 gap-3 max-h-[200px] overflow-y-auto p-2 border rounded">
              {points.map((point) => (
                <Input
                  key={`input-${point.id}`}
                  type="text"
                  readOnly
                  value={point.tag}
                  className="text-center text-sm"
                />
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold">Componentes dos Pontos Selecionados</h3>
                <div className="flex items-center justify-between mb-4">
                  <Button
                    type="button"
                    onClick={handleAddComponentType}
                    className="flex items-center gap-2"
                    size="sm"
                    disabled={getAvailableTypes().length === 0}
                  >
                    <Plus size={16} />
                    Adicionar tipo de componente
                  </Button>
                </div>
              </div>
              {/* {isLoadingExistingComponents && (
                <span className="text-sm text-gray-500">Carregando componentes existentes...</span>
              )} */}

              {!isLoadingExistingComponents && componentTypes.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  Nenhum componente encontrado nos pontos selecionados
                </div>
              )}

              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700 pb-2 border-b mb-2">
                <div className="col-span-3">Tipo</div>
                <div className="col-span-7">Componente</div>
                <div className="col-span-2">Operações</div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {componentTypes.map((type) => (
                <div key={type.id} className="grid grid-cols-12 gap-4 items-center py-2">
                  <div className="col-span-3">
                    <span className="text-sm">{type.name}</span>
                  </div>
                  <div className="col-span-8">
                    <Select
                      value={type.selectedComponentId}
                      onValueChange={(value) => handleComponentChange(type.id, value)}
                      disabled={type.isLoadingComponents}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            type.isLoadingComponents
                              ? 'Carregando componentes...'
                              : type.isFromExistingPoints
                                ? '--- Selecione um novo componente ---'
                                : '--- Selecione um componente para substituir ---'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {type.availableComponents?.length
                          ? type.availableComponents.map((component) => (
                              <SelectItem key={component.id} value={component.id.toString()}>
                                {component.name}
                              </SelectItem>
                            ))
                          : !type.isLoadingComponents && (
                              <SelectItem value="no-components" disabled>
                                Nenhum componente disponível
                              </SelectItem>
                            )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveComponentType(type.id)}
                      className="p-1"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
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
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Alterações</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Para confirmar as alterações em massa nos componentes, digite sua senha:
            </p>
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                }}
                className={passwordError ? 'border-red-500' : ''}
              />
              {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handlePasswordCancel}>
              Cancelar
            </Button>
            <Button onClick={handlePasswordConfirm}>Confirmar e Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
