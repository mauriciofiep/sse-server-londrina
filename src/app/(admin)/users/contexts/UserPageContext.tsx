// contexts/UserPageContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { listAction as listProfilesAction } from '~/app/actions/profiles';
import { showAction as getUserAction } from '~/app/actions/users';
import { Profile } from '~/interfaces/profiles';
import { User } from '~/interfaces/users';

interface UserPageContextType {
  user: User | null;
  profiles: Profile[] | null;
  loading: boolean;
  error: string | null;
  refreshUser: () => void;
  setUser: (user: User) => void;
}

const UserPageContext = createContext<UserPageContextType | undefined>(undefined);

interface UserPageProviderProps {
  userId: number;
  children: ReactNode;
}

export const UserPageProvider: React.FC<UserPageProviderProps> = ({ userId, children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [profiles, setProfile] = useState<Profile[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userResult, profileResult] = await Promise.all([
        getUserAction(userId),
        listProfilesAction({ status: '1' }),
      ]);

      if (!profileResult.success || !userResult.success) {
        throw new Error(profileResult.error || userResult.error || 'Erro desconhecido');
      }

      setProfile(profileResult.data!);
      setUserState(userResult.data!);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [userId, fetchData]);

  const refreshUser = () => {
    fetchData();
  };

  const setUser = (updatedUser: User) => {
    setUserState(updatedUser);
  };

  return (
    <UserPageContext.Provider value={{ user, profiles, loading, error, refreshUser, setUser }}>
      {children}
    </UserPageContext.Provider>
  );
};

export const useUserPage = (): UserPageContextType => {
  const context = useContext(UserPageContext);
  if (!context) {
    throw new Error('useUser deve ser usado dentro de um UserProvider');
  }
  return context;
};
