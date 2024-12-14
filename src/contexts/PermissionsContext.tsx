'use client';

import { createContext, useContext } from 'react';
import { Permission } from '~/interfaces/profiles';

interface PermissionsContextValue {
  permissions: Permission[];
}

const PermissionsContext = createContext<PermissionsContextValue>({ permissions: [] });

export function PermissionsProvider({
  permissions,
  children,
}: {
  permissions: Permission[];
  children: React.ReactNode;
}) {
  return (
    <PermissionsContext.Provider value={{ permissions }}>{children}</PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext).permissions;
}
