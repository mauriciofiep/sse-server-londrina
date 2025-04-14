// src/contexts/MessageDialogContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import MessageDialog from '~/components/MessageDialog';

interface MessageDialogContextProps {
  showError: (title: string, description: string[]) => void;
  showSuccess: (title: string, description: string[]) => void;
  showConfirmation: (title: string, description: string[], onConfirm: () => void) => void;
}

export const MessageDialogContext = createContext<MessageDialogContextProps | undefined>(undefined);

export const MessageDialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [dialogState, setDialogState] = useState<{
    open: boolean;
    type: 'error' | 'success' | 'confirmation';
    title: string;
    description: string[];
    onConfirm?: () => void;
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

  const showConfirmation = useCallback(
    (title: string, description: string[], onConfirm: () => void) => {
      setDialogState({
        open: true,
        type: 'confirmation',
        title,
        description,
        onConfirm,
      });
    },
    [],
  );

  const handleClose = () => {
    setDialogState((prev) => ({ ...prev, open: false }));
  };

  return (
    <MessageDialogContext.Provider value={{ showError, showSuccess, showConfirmation }}>
      {children}
      <MessageDialog
        open={dialogState.open}
        type={dialogState.type}
        title={dialogState.title}
        description={dialogState.description}
        onClose={handleClose}
        onConfirm={dialogState.onConfirm}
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
