'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

import {
  showGroupAction,
  StoreGroupAction,
  DeleteGroupAction,
  updateGroupAction,
} from '~/app/actions/group';
import { DefaultResponse } from '~/interfaces/api';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { Group, GroupFormData, GroupFormMode } from '~/interfaces/group';

interface GroupDetailContextType {
  group: Group | null;
  loading: boolean;
  error: string | null;
  mode: GroupFormMode;
  initializeGroup: (initialData?: Partial<Group>) => void;
  setMode: (mode: GroupFormMode) => void;
  fetchGroup: (id: number) => Promise<void>;
  setGroup: (data: Partial<Group> | null, reset?: boolean) => void;
  refresh: () => void;
  save: (data: GroupFormData) => Promise<{
    success: boolean;
    validationErrors?: Record<string, string[]>;
    error?: string;
  }>;
  remove: (id: number) => Promise<DefaultResponse<Group>>;
}

const GroupDetailContext = createContext<GroupDetailContextType | undefined>(undefined);

export const GroupDetailProvider = ({ children }: { children: ReactNode }) => {
  const { showSuccess, showError } = useMessageDialog();

  const [group, setGroupState] = useState<Group | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<GroupFormMode>(GroupFormMode.LIST);

  const getEmptyGroup = useCallback(
    (overrides: Partial<Group> = {}): Group => ({
      id: '',
      name: '',
      group_id: null,
      sub_groups: [],
      public_lighting_points: [],
      operating_mode: undefined,
      telemanagement_parameter: undefined,
      ...overrides,
    }),
    [],
  );

  const initializeGroup = useCallback(
    (initialData: Partial<Group> = {}) => {
      setGroupState(getEmptyGroup(initialData));
      setMode(GroupFormMode.CREATE);
      setError(null);
      setLoading(false);
    },
    [getEmptyGroup],
  );

  const fetchGroup = useCallback(
    async (id: number) => {
      setLoading(true);
      setError(null);

      try {
        const result = await showGroupAction(id);
        if (!result.success || !result.data) {
          throw new Error(result.error || 'Erro ao carregar grupo: dados não encontrados.');
        }
        setGroupState(result.data as Group);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erro desconhecido ao carregar grupo';
        setError(errorMessage);
        showError('Erro ao Carregar', [errorMessage]);
      } finally {
        setLoading(false);
      }
    },
    [showError],
  );

  const setGroup = useCallback(
    (data: Partial<Group> | null, reset: boolean = false) => {
      if (data === null) {
        setGroupState(null);
      } else if (reset) {
        setGroupState(getEmptyGroup(data));
      } else {
        setGroupState((prev) => ({ ...prev, ...data }) as Group);
      }
    },
    [getEmptyGroup],
  );

  const save = useCallback(
    async (data: GroupFormData) => {
      if (!data && group) {
        setError('Nenhum dado de grupo para salvar.');
        showError('Erro', ['Nenhum dado de grupo para salvar.']);
        return { success: false, error: 'Nenhum dado para salvar' };
      }

      setLoading(true);
      setError(null);
      let messageText = '';

      try {
        let result: DefaultResponse<Group>;
        if (mode === GroupFormMode.EDIT) {
          result = await updateGroupAction(group?.id as number, data);
          messageText = 'Grupo editado com sucesso';
        } else if (mode === GroupFormMode.CREATE) {
          result = await StoreGroupAction(data);
          messageText = 'Grupo cadastrado com sucesso';
        } else {
          setLoading(false);
          return { success: false };
        }

        if (!result.success) {
          if (result.statusCode === 422 && result.errors) {
            return {
              success: false,
              validationErrors: result.errors,
            };
          }
          throw new Error(result.error || 'Erro ao salvar o grupo.');
        }

        setGroupState(result.data as Group);
        showSuccess('Sucesso', [messageText]);
        return { success: true };
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido ao salvar';
        setError(errorMessage);

        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setLoading(false);
      }
    },
    [mode, group, showSuccess, showError],
  );

  const remove = useCallback(
    async (id: number): Promise<DefaultResponse<Group>> => {
      if (!id) return { success: false, error: 'ID inválido', statusCode: 400 };

      setLoading(true);
      setError(null);
      try {
        const result = await DeleteGroupAction(Number(id), true);
        if (result.success) {
          showSuccess('Sucesso', ['Grupo removido com sucesso.']);
          setGroupState(null); // Limpa o grupo do estado
        } else {
          setError(result.error || 'Erro ao remover o grupo.');
          showError('Erro ao Remover', [result.error || 'Erro ao remover o grupo.']);
        }
        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido ao remover';
        setError(errorMessage);
        showError('Erro ao Remover', [errorMessage]);
        return { success: false, error: errorMessage, statusCode: 500 };
      } finally {
        setLoading(false);
      }
    },
    [showError, showSuccess],
  );

  const refresh = useCallback(async () => {
    if (group?.id && typeof group.id === 'number' && group.id > 0) {
      await fetchGroup(group?.id);
    }
  }, [fetchGroup, group]);

  return (
    <GroupDetailContext.Provider
      value={{
        group,
        loading,
        error,
        mode,
        initializeGroup,
        setMode,
        fetchGroup,
        setGroup,
        refresh,
        save,
        remove,
      }}
    >
      {children}
    </GroupDetailContext.Provider>
  );
};

export const useGroupDetail = () => {
  const ctx = useContext(GroupDetailContext);
  if (!ctx) throw new Error('useGroupDetail deve ser usado dentro de GroupDetailProvider');
  return ctx;
};
