import { LoadingSpinner } from '../ui';

const SpinnerPage = () => {
  return (
    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <LoadingSpinner size={32} className="text-primary" />
        <p className="text-sm text-muted-foreground animate-pulse">
          Processando, isso pode levar alguns minutos...
        </p>
      </div>
    </div>
  );
};

export default SpinnerPage;
