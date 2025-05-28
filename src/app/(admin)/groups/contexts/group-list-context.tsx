'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';

import { Group } from '~/interfaces/group';
import { getGroupsAction } from '~/app/actions/group';
import { OperationMode } from '~/interfaces/operation-modes';
import { GeoJsonCollections } from '~/interfaces/geojson-map';
import { getGeoJsonDataAction } from '~/app/actions/geojson-map';
import { Telemanagement } from '~/interfaces/telemanagement-params';
import { listAction } from '~/app/actions/operation-modes-standard';
import { getTelemanagementsAction } from '~/app/actions/telemanagement-parameters';

interface GroupListContextType {
  groups: Group[];
  geoJsonData: GeoJsonCollections | undefined;
  telemanagements: Telemanagement[];
  operatingModes: OperationMode[];
  loading: boolean;
  error: string | null;
  version: number;
  refresh: () => Promise<void>;
}

const GroupListContext = createContext<GroupListContextType | undefined>(undefined);

export const GroupListProvider = ({ children }: { children: ReactNode }) => {
  const [version, setVersion] = useState<number>(1);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [geoJsonData, setGeoJsonData] = useState<GeoJsonCollections | undefined>(undefined);
  const [telemanagements, setTelemanagements] = useState<Telemanagement[]>([]);
  const [operatingModes, setOperatingModes] = useState<OperationMode[]>([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [groupsRes, geoJsonRes, telemanagementRes, operationModesRes] = await Promise.all([
        getGroupsAction(),
        getGeoJsonDataAction(),
        getTelemanagementsAction({ per_page: 100 }),
        listAction({ per_page: 100 }),
      ]);
      const errors = [
        [!groupsRes.success, groupsRes.error],
        [!geoJsonRes.success, geoJsonRes.error],
        [!telemanagementRes.success, telemanagementRes.error],
        [!operationModesRes.success, operationModesRes.error],
      ].filter(([hasError]) => hasError);

      if (errors.length > 0) {
        throw new Error(errors.map(([, e]) => e).join(' | '));
      }

      setGroups(groupsRes.data ?? []);
      setGeoJsonData(geoJsonRes.data);
      setTelemanagements(telemanagementRes.data ?? []);
      setOperatingModes(operationModesRes.data ?? []);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const updatedGroups = await getGroupsAction();

      if (updatedGroups.success && updatedGroups.data) {
        setGroups([...updatedGroups.data]);
        setVersion((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Erro ao atualizar grupos:', error);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <GroupListContext.Provider
      value={{
        groups,
        geoJsonData,
        telemanagements,
        operatingModes,
        loading,
        error,
        version,
        refresh,
      }}
    >
      {children}
    </GroupListContext.Provider>
  );
};

export const useGroupList = () => {
  const ctx = useContext(GroupListContext);
  if (!ctx) throw new Error('useGroupList deve ser usado dentro de GroupListProvider');
  return ctx;
};
