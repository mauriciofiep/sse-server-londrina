import { useCallback, useState } from 'react';

export const usePasswordModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const openModal = useCallback(() => {
    setIsOpen(true);
    setPassword('');
    setError('');
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setPassword('');
    setError('');
    setIsLoading(false);
  }, []);

  const updatePassword = useCallback(
    (newPassword: string) => {
      setPassword(newPassword);
      if (error) setError('');
    },
    [error],
  );

  const validateAndSubmit = useCallback(
    async (onSubmit: (password: string) => Promise<void>) => {
      if (!password.trim()) {
        setError('Password is required');
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        await onSubmit(password);
        // NÃO fechar modal aqui - deixar handlePasswordConfirm decidir
      } catch (error) {
        console.error('Password validation error:', error);
        setError('Erro ao processar solicitação');
      } finally {
        setIsLoading(false);
      }
    },
    [password], // Remover closeModal das dependências
  );

  const setPasswordError = useCallback((errorMessage: string) => {
    setError(errorMessage);
  }, []);

  return {
    isOpen,
    password,
    error,
    isLoading,
    openModal,
    closeModal,
    updatePassword,
    validateAndSubmit,
    setPasswordError,
  };
};
