// src/components/Authorize.tsx
'use client';

import { usePermissions } from '~/contexts/PermissionsContext';
import { hasPermission } from '~/misc/permissions';
import { AuthorizeProps } from '~/interfaces/authorize';

export function Authorize({ permission, children }: AuthorizeProps) {
  const permissions = usePermissions();

  // if permission is not defined, render children
  if (!permission) {
    return <>{children}</>;
  }

  if (!hasPermission(permissions, permission)) {
    return null;
  }

  return <>{children}</>;
}
