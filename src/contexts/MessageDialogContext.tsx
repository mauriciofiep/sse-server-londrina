// src/contexts/MessageDialogContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import MessageDialog from '~/components/MessageDialog';

interface MessageDialogContextProps {
  showError: (title: string, description: string[]) => void;
  showSuccess: (title: string, description: string[]) => void;
}

export const MessageDialogContext = createContext<MessageDialogContextProps | undefined>(undefined);

export const MessageDialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [dialogState, setDialogState] = useState<{
    open: boolean;
    type: 'error' | 'success';
    title: string;
    description: string[];
  }>({
    open: false,
    type: 'success',
    title: '',
    description: [],
  });

  const showError = useCallback((title: string, description: string[]) => {
    setDialogState({
      open: true,
      type: 'error',
      title,
      description,
    });
  }, []);

  const showSuccess = useCallback((title: string, description: string[]) => {
    setDialogState({
      open: true,
      type: 'success',
      title,
      description,
    });
  }, []);

  const handleClose = () => {
    setDialogState((prev) => ({ ...prev, open: false }));
  };

  return (
    <MessageDialogContext.Provider value={{ showError, showSuccess }}>
      {children}
      <MessageDialog
        open={dialogState.open}
        type={dialogState.type}
        title={dialogState.title}
        description={dialogState.description}
        onClose={handleClose}
      />
    </MessageDialogContext.Provider>
  );
};

export const useMessageDialog = (): MessageDialogContextProps => {
  const context = useContext(MessageDialogContext);
  if (!context) {
    throw new Error('useMessageDialog must be used within a MessageDialogProvider');
  }
  return context;
};
