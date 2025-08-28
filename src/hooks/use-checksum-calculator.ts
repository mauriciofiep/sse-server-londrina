import { useState } from 'react';

interface ChecksumResult {
  reflected_big_endian: string;
  reflected_little_endian: string;
  non_reflected_big_endian: string;
}

interface UseChecksumCalculatorReturn {
  calculateChecksum: (file: File) => Promise<ChecksumResult | null>;
  isCalculating: boolean;
  error: string | null;
}

export const useChecksumCalculator = (): UseChecksumCalculatorReturn => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateChecksum = async (file: File): Promise<ChecksumResult | null> => {
    setIsCalculating(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/firmware/checksum', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erro ao calcular checksum');
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Erro desconhecido');
      }

      return data.checksums;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return null;
    } finally {
      setIsCalculating(false);
    }
  };

  return { calculateChecksum, isCalculating, error };
};
