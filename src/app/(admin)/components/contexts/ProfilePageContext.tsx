// contexts/ProfilePageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { listAction as getPermissionsAction } from '~/app/actions/permissions';
import { showAction as getProfileAction } from '~/app/actions/profiles';
import { Profile, GroupedPermission } from '~/interfaces/profiles';

interface ProfilePageContextType {
  profile: Profile | null;
  permissions: GroupedPermission[] | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => void;
  setProfile: (profile: Profile) => void;
}

const ProfilePageContext = createContext<ProfilePageContextType | undefined>(undefined);

interface ProfilePageProviderProps {
  profileId: number;
  children: ReactNode;
}

export const ProfilePageProvider: React.FC<ProfilePageProviderProps> = ({
  profileId,
  children,
}) => {
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [permissions, setPermissions] = useState<GroupedPermission[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [permissionsResult, profileResult] = await Promise.all([
        getPermissionsAction(),
        getProfileAction(profileId),
      ]);

      if (!permissionsResult.success || !profileResult.success) {
        throw new Error(permissionsResult.error || profileResult.error || 'Erro desconhecido');
      }

      setPermissions(permissionsResult.data!);
      setProfileState(profileResult.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    fetchData();
  }, [profileId, fetchData]);

  const refreshProfile = () => {
    fetchData();
  };

  const setProfile = (updatedProfile: Profile) => {
    setProfileState(updatedProfile);
  };

  return (
    <ProfilePageContext.Provider
      value={{ profile, permissions, loading, error, refreshProfile, setProfile }}
    >
      {children}
    </ProfilePageContext.Provider>
  );
};

export const useProfilePage = (): ProfilePageContextType => {
  const context = useContext(ProfilePageContext);
  if (!context) {
    throw new Error('useProfile deve ser usado dentro de um ProfileProvider');
  }
  return context;
};
