// app/(admin)/error.tsx
'use client'; // Importante para componentes que tratam erros

import { useEffect } from 'react';

export default function AdminError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void; // função para tentar recarregar a página
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-4xl font-semibold text-gray-800">
        Ops! Ocorreu um erro na área administrativa.
      </h1>
      <p className="text-gray-600">{error.message}</p>
      <button onClick={() => reset()}>Tentar novamente</button>
    </div>
  );
}
