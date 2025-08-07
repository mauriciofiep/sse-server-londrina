import sessionStorageHelper from '~/misc/session-storage-helper';

export interface PointCoordinates {
  latitude: number;
  longitude: number;
  timestamp: number;
}

const STORAGE_KEY = 'new-point-coordinates';
const EXPIRY_TIME = 10 * 60 * 1000; // 10 minutos

export const SelectPointCoordinates = {
  /**
   * Armazena coordenadas do novo ponto no sessionStorage
   * @param latitude - Latitude do ponto clicado
   * @param longitude - Longitude do ponto clicado
   */
  set(latitude: number, longitude: number): void {
    const coordinates: PointCoordinates = {
      latitude,
      longitude,
      timestamp: Date.now(),
    };
    sessionStorageHelper.set(STORAGE_KEY, coordinates);
  },

  /**
   * Recupera coordenadas armazenadas (se ainda válidas)
   * @returns Coordenadas ou null se expiradas/inexistentes
   */
  get(): PointCoordinates | null {
    try {
      const coordinates = sessionStorageHelper.get<PointCoordinates>(STORAGE_KEY);
      if (!coordinates) return null;

      const isExpired = Date.now() - coordinates.timestamp > EXPIRY_TIME;

      if (isExpired) {
        SelectPointCoordinates.clear();
        return null;
      }

      return coordinates;
    } catch (error) {
      console.error('Erro ao recuperar coordenadas armazenadas:', error);
      SelectPointCoordinates.clear();
      return null;
    }
  },

  /**
   * Remove coordenadas armazenadas
   */
  clear(): void {
    sessionStorageHelper.remove(STORAGE_KEY);
  },

  /**
   * Verifica se existem coordenadas válidas armazenadas
   */
  hasValidStoredCoordinates(): boolean {
    return SelectPointCoordinates.get() !== null;
  },
};
