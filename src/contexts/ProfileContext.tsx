'use client';

import { createContext, useContext } from 'react';
import { Profile } from '~/interfaces/profiles';

interface ProfileContextValue {
  profile: Profile | null;
}

const ProfileContext = createContext<ProfileContextValue>({ profile: null });

export function ProfileProvider({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return <ProfileContext.Provider value={{ profile }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  return useContext(ProfileContext).profile;
}
