// src/components/Authorize.tsx
'use client';

import { useProfile } from '~/contexts/ProfileContext';
import { hasPermission } from '~/misc/permissions';
import { AuthorizeProps } from '~/interfaces/authorize';

export function Authorize({ permission, children }: AuthorizeProps) {
  const profile = useProfile();

  // if permission is not defined, render children
  if (!permission) {
    return <>{children}</>;
  }

  if (!profile) {
    return null;
  }

  if (!hasPermission(profile, permission)) {
    return null;
  }

  return <>{children}</>;
}
