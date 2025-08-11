'use client';

import { createContext, ReactNode, useContext, useState } from 'react';

export enum MapMode {
  NORMAL = 'normal',
  CREATING_POINT = 'creating_point',
}

interface MapCreationContextType {
  mode: MapMode;
  setMode: (mode: MapMode) => void;
  isCreatingPoint: boolean;
  activatePointCreation: () => void;
  cancelPointCreation: () => void;
}

const MapCreationContext = createContext<MapCreationContextType | undefined>(undefined);

export const MapCreationProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<MapMode>(MapMode.NORMAL);

  const isCreatingPoint = mode === MapMode.CREATING_POINT;

  const activatePointCreation = () => {
    setMode(MapMode.CREATING_POINT);
  };

  const cancelPointCreation = () => {
    setMode(MapMode.NORMAL);
  };

  return (
    <MapCreationContext.Provider
      value={{
        mode,
        setMode,
        isCreatingPoint,
        activatePointCreation,
        cancelPointCreation,
      }}
    >
      {children}
    </MapCreationContext.Provider>
  );
};

export const useMapCreation = () => {
  const context = useContext(MapCreationContext);
  if (!context) {
    // throw new Error('useMapCreation must be used within MapCreationProvider');
    return {
      mode: MapMode.NORMAL,
      setMode: () => {},
      isCreatingPoint: false,
      activatePointCreation: () => {},
      cancelPointCreation: () => {},
    };
  }
  return context;
};
