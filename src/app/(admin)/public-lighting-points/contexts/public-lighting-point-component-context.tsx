'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';

import {
  deleteComponentFromPoint,
  lisComponentsPoint,
  showComponentsPoint,
} from '~/app/actions/public-lighting-points';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import {
  ComponentModalFormData,
  ComponentsProps,
  CustomError,
  ResponseShowBindToComponent,
} from '~/interfaces/public-lighting-point';
import { listAction as listLuminaires } from '~/app/actions/luminaires';
import { listAction as listComponents } from '~/app/actions/components';
import { getGatewaysAction as listGetGateways } from '~/app/actions/gateways';
import { listAction as listModules } from '~/app/actions/modules';
import { buildSelectOptions } from '~/misc/build-select-options';
import { Luminaire } from '~/interfaces/luminaires';
import { Component } from '~/interfaces/components';
import { Gateway } from '~/interfaces/gateways';
import { Module } from '~/interfaces/modules';
import { useForm, UseFormReturn } from 'react-hook-form';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { zodResolver } from '@hookform/resolvers/zod';
import { componentModalSchema } from '~/validations/public-lighting-point';
import { isCustomError, saveComponentLightingPoint } from '../helpers/helpers';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { usePublicLightingPoint } from './public-lighting-point-context';

interface PointComponentContextType {
  loading: boolean;
  error: string | null;
  components: ComponentsProps[];
  selectedComponent: ComponentsProps | undefined;
  luminairesOptions: DefaultSelectOptions[];
  remoteModulesOptions: DefaultSelectOptions[];
  componentsOptions: DefaultSelectOptions[];
  gatewayOptions: DefaultSelectOptions[];
  refresh: () => void;
  setSelectedComponent: (data: ComponentsProps | undefined) => void;
  // Form and Actions
  form: UseFormReturn<ComponentModalFormData>;
  selectedType: ComponentModalFormData['component_type'];
  modalFormMode: 'create' | 'update' | 'view';
  setModalFormMode: React.Dispatch<React.SetStateAction<'create' | 'update' | 'view'>>;
  isLoadingComponentDetails: boolean;
  handleDelete: (data: ComponentsProps) => Promise<void>;
  handleViewComponent: (item: ComponentsProps) => Promise<boolean>;
  handleEditComponent: (item: ComponentsProps) => Promise<boolean>;
  handleSubmit: (onSuccess: () => void) => (data: ComponentModalFormData) => Promise<void>;
  clearForm: () => void;
}

const PointComponentContext = createContext<PointComponentContextType | undefined>(undefined);

interface PointComponentProviderProps {
  point_id: number;
  children: ReactNode;
}

export const PointComponentProvider: React.FC<PointComponentProviderProps> = ({
  point_id,
  children,
}) => {
  const { point } = usePublicLightingPoint();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const [components, setComponents] = useState<ComponentsProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<ComponentsProps | undefined>(
    undefined,
  );
  // options
  const [luminairesOptions, setLuminairesOptions] = useState<DefaultSelectOptions[]>([]);
  const [remoteModulesOptions, setRemoteModulesOptions] = useState<DefaultSelectOptions[]>([]);
  const [componentsOptions, setComponentsOptions] = useState<DefaultSelectOptions[]>([]);
  const [gatewayOptions, setGatewayOptions] = useState<DefaultSelectOptions[]>([]);

  // States from hooks
  const [modalFormMode, setModalFormMode] = useState<'create' | 'update' | 'view'>('create');
  const [isLoadingComponentDetails, setIsLoadingComponentDetails] = useState<boolean>(false);

  // Form instance from use-component-form
  const form = useForm<ComponentModalFormData>({
    resolver: zodResolver(componentModalSchema),
    defaultValues: {
      component_type: undefined,
      is_reuse: false,
      installation_date: null,
      direction: null,
      luminaire_model_id: null,
      remote_management_module_id: null,
      gateway_id: null,
      component_id: null,
      pivot_id: undefined,
      pivot_luminaire_model_id: null,
    },
  });

  const selectedType = form.watch('component_type');

  const clearForm = useCallback(() => {
    form.reset({
      component_type: undefined,
      is_reuse: false,
      installation_date: null,
      luminaire_model_id: null,
      remote_management_module_id: null,
      direction: null,
      component_id: null,
      gateway_id: null,
      pivot_id: undefined,
      pivot_luminaire_model_id: null,
    });
  }, [form]);

  useEffect(() => {
    if (modalFormMode === 'create') {
      form.clearErrors();
      form.setValue('luminaire_model_id', null);
      form.setValue('remote_management_module_id', null);
      form.setValue('direction', null);
      form.resetField('component_id');
      form.resetField('gateway_id');
    }
  }, [selectedType, form, modalFormMode]);

  const fetchSelectOptions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [luminairesRes, componentsRes, gatewayRes, moduleRes] = await Promise.all([
        listLuminaires({ status: '1', per_page: 1000 }),
        listComponents({ status: '1', per_page: 1000 }),
        listGetGateways({ status: '1', linked: '0', per_page: 1000 }),
        listModules({ status: '1', linked: '0', per_page: 1000 }),
      ]);

      const errors = [
        [!luminairesRes.success, luminairesRes.error],
        [!componentsRes.success, componentsRes.error],
        [!gatewayRes.success, gatewayRes.error],
        [!moduleRes.success, moduleRes.error],
      ].filter(([hasError]) => hasError);

      if (errors.length > 0) {
        throw new Error(errors.map(([, e]) => e).join(' | '));
      }

      setLuminairesOptions(
        buildSelectOptions<Luminaire>({
          items: luminairesRes.data ?? [],
          valueKey: 'id',
          labelKey: 'model',
          includeDefaultOption: false,
        }),
      );
      setRemoteModulesOptions(
        buildSelectOptions<Module>({
          items: moduleRes.data ?? [],
          valueKey: 'id',
          labelKey: 'mac',
          includeDefaultOption: false,
        }),
      );
      setComponentsOptions(
        buildSelectOptions<Component>({
          items: componentsRes.data ?? [],
          valueKey: 'id',
          labelKey: 'name',
          includeDefaultOption: false,
        }),
      );
      setGatewayOptions(
        buildSelectOptions<Gateway>({
          items: gatewayRes.data ?? [],
          valueKey: 'id',
          labelKey: 'mac',
          includeDefaultOption: false,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro interno ao buscar informações.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchComponents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await lisComponentsPoint(point_id);

      if (!response.success) {
        throw new Error(response.error || 'Erro desconhecido');
      }

      setComponents(response.data ?? []);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [point_id]);

  const refresh = useCallback(() => {
    fetchComponents();
    fetchSelectOptions();
  }, [fetchComponents, fetchSelectOptions]);

  useEffect(() => {
    fetchComponents();
    fetchSelectOptions();
  }, [point_id, fetchComponents, fetchSelectOptions]);

  const handleDelete = async (data: ComponentsProps) => {
    if (!point_id) return;
    showConfirmation(
      'Confirmar Exclusão',
      ['Você tem certeza que deseja excluir este item?'],
      async () => {
        try {
          const response = await deleteComponentFromPoint(point_id, {
            component_type: data.type,
            pivot_id: data.pivot_id!,
          });

          if (response.success) {
            showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);
            refresh();
          } else {
            const errorMessages = response.errors
              ? Object.values(response.errors).flat()
              : [response.error || 'Não foi possível deletar o componente.'];
            throw {
              message: response.error || 'Falha ao deletar componente',
              errors: errorMessages,
              statusCode: response.statusCode,
            } as CustomError;
          }
        } catch (error) {
          if (isCustomError(error)) showError('Erro', error.errors);
          else if (error instanceof Error) showError('Erro', [error.message]);
          else showError('Erro', ['Ocorreu um erro inesperado.']);
        }
      },
    );
  };

  const loadComponentDetails = useCallback(
    async (item: ComponentsProps, mode: 'view' | 'update') => {
      if (!point_id) return { success: false };
      try {
        setIsLoadingComponentDetails(true);
        const formData: Partial<ComponentModalFormData> = {
          component_type: item.type,
          is_reuse: item.reuse,
          installation_date: item.installation_date,
          direction: item.direction,
          pivot_id: item.pivot_id ?? null,
        };
        const selected_id = ['components'].includes(item.type) ? item.id! : item.pivot_id;
        const { data: component } = await showComponentsPoint({
          point_id: point_id,
          type: item.type,
          pivot_id: selected_id,
          mode,
        });

        if (!component) {
          showError('Erro', ['Não foi possível carregar os dados do componente.']);
          return { success: false };
        }

        switch (item.type) {
          case 'luminaire':
            formData.luminaire_model_id = (component as ResponseShowBindToComponent).id;
            formData.remote_management_module_id = (
              component as ResponseShowBindToComponent
            ).remote_management_module_id;
            formData.pivot_luminaire_model_id = (
              component as ResponseShowBindToComponent
            ).pivot_luminaire_model_id;
            break;
          case 'module':
            formData.remote_management_module_id = (component as ResponseShowBindToComponent).id;
            formData.luminaire_model_id = (
              component as ResponseShowBindToComponent
            ).luminaire_model_id;
            formData.pivot_luminaire_model_id = (
              component as ResponseShowBindToComponent
            ).pivot_luminaire_model_id;
            break;
          case 'gateway':
            formData.gateway_id = (component as ResponseShowBindToComponent).id;
            break;
          case 'components':
            formData.component_id = item.id;
            break;
        }

        return { success: true, formData };
      } catch (error) {
        console.error('Erro ao carregar detalhes do componente:', error);
        showError('Erro', ['Ocorreu um erro ao buscar os detalhes do componente.']);
        return { success: false };
      } finally {
        setIsLoadingComponentDetails(false);
      }
    },
    [point_id, showError],
  );

  const handleViewComponent = async (item: ComponentsProps): Promise<boolean> => {
    setModalFormMode('view');
    const result = await loadComponentDetails(item, 'view');
    if (result.success && result.formData) {
      form.reset(result.formData);
      return true;
    }
    return false;
  };

  const handleEditComponent = async (item: ComponentsProps): Promise<boolean> => {
    setModalFormMode('update');
    const result = await loadComponentDetails(item, 'update');
    if (result.success && result.formData) {
      form.reset(result.formData);
      return true;
    }
    return false;
  };

  const handleSubmit = (onSuccess: () => void) => async (data: ComponentModalFormData) => {
    if (modalFormMode === 'view') return;
    try {
      // Garante que sempre terei o pivot_luminaire_model_id atualizado de acordo com o luminaire_model_id informado caso seja editado
      if (data.component_type === 'module' && data.luminaire_model_id) {
        data.pivot_luminaire_model_id =
          components.find(
            (component) =>
              component.id === data.luminaire_model_id && component.type === 'luminaire',
          )?.pivot_id || null;
      }

      const response = await saveComponentLightingPoint(modalFormMode, point!, data);
      if (!response.success) {
        if (response.errors) setFormErrorsFromApi(response.errors, form.setError);
        showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        return;
      }
      showSuccess('Sucesso', [response.message || 'Componente salvo com sucesso.']);
      refresh();
      onSuccess();
    } catch (error) {
      console.error('Erro no onSubmit:', error);
      showError('Erro', ['Falha ao processar os dados do componente.']);
    }
  };

  return (
    <PointComponentContext.Provider
      value={{
        loading,
        error,
        components,
        selectedComponent,
        luminairesOptions,
        remoteModulesOptions,
        componentsOptions,
        gatewayOptions,
        refresh,
        setSelectedComponent,
        // Form and Actions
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
      }}
    >
      {children}
    </PointComponentContext.Provider>
  );
};

export const usePointComponent = (): PointComponentContextType => {
  const context = useContext(PointComponentContext);
  if (!context) {
    throw new Error('usePointComponent deve ser usado dentro de um PointComponentProvider');
  }
  return context;
};
