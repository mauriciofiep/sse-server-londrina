'use client';

import { DropdownMenuItem } from '@/components/ui';
import { logout } from '~/app/actions/auth';
import { LogOut } from 'lucide-react';

export default function LogoutButton() {
  const handleLogout = async () => {
    await logout();
  };

  return (
    <DropdownMenuItem onClick={handleLogout}>
      <div className="inline-flex items-center gap-2">
        <LogOut />
        <span>Logout</span>
      </div>
    </DropdownMenuItem>
  );
}
