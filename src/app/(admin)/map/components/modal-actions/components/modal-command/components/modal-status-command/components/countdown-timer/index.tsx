'use client';
import { useEffect, useState } from 'react';
import { getCommandTimeoutInSeconds } from '~/constants/command';

export const CountdownTimer = ({ createdAt }: { createdAt: string }) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const timeoutSeconds = getCommandTimeoutInSeconds();
      const createdTime = new Date(createdAt).getTime();
      const now = new Date().getTime();
      const elapsedSeconds = Math.floor((now - createdTime) / 1000);
      const remainingSeconds = Math.max(0, timeoutSeconds - elapsedSeconds);
      return remainingSeconds;
    };

    const updateTimer = () => {
      setTimeLeft(calculateTimeLeft());
    };

    updateTimer(); // Atualização inicial
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [createdAt]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (timeLeft === 0) {
    return (
      <span className="text-xs opacity-75">
        <span className="font-semibold">Tempo:</span> ---
      </span>
    );
  }

  return (
    <span className="text-xs opacity-75">
      <span className="font-semibold">Tempo:</span> {formatTime(timeLeft)}
    </span>
  );
};
