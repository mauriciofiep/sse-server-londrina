'use client';
import { useEffect, useState } from 'react';
import { CommandStatus, getCommandTimeoutInSeconds } from '~/constants/command';

export const CountdownTimer = ({ updatedAt, status }: { updatedAt: string; status: number }) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (status !== CommandStatus.PROCESSING) {
      setTimeLeft(0);
      return;
    }

    const calculateTimeLeft = () => {
      const timeoutSeconds = getCommandTimeoutInSeconds();
      const updatedTime = new Date(updatedAt).getTime();
      const now = new Date().getTime();
      const elapsedSeconds = Math.floor((now - updatedTime) / 1000);
      const remainingSeconds = Math.max(0, timeoutSeconds - elapsedSeconds);
      return remainingSeconds;
    };

    const updateTimer = () => {
      setTimeLeft(calculateTimeLeft());
    };

    updateTimer(); // Atualização inicial
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [updatedAt, status]);

  const formatTime = (seconds: number) => {
    if (seconds <= 0 || isNaN(seconds)) {
      return '--:--';
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <span className="text-xs opacity-75">
      <span className="font-semibold">Tempo:</span> {formatTime(timeLeft)}
    </span>
  );
};
