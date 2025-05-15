'use client';
import React, { ReactNode } from 'react';

import { GroupListProvider } from './contexts/group-list-context';
import { GroupDetailProvider } from './contexts/group-detail-context';

export default function GroupsLayout({ children }: { children: ReactNode }) {
  return (
    <GroupListProvider>
      <GroupDetailProvider>{children}</GroupDetailProvider>
    </GroupListProvider>
  );
}
