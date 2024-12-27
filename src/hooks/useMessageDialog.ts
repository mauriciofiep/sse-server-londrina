// hooks/useMessageDialog.ts

import { useContext } from 'react';
import { MessageDialogContext } from '~/contexts/MessageDialogContext';

export const useMessageDialog = () => {
  const context = useContext(MessageDialogContext);
  if (!context) {
    throw new Error('useMessageDialog must be used within a MessageDialogProvider');
  }
  return context;
};
