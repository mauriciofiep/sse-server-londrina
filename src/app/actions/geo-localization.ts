export interface ReverseGeocodeAddress {
  road?: string;
  suburb?: string;
  city?: string;
  state?: string;
  postcode?: string;
}

/**
 * Obtém informações de endereço a partir de coordenadas de latitude e longitude
 * usando a API gratuita Nominatim da OpenStreetMap.
 * @param lat Latitude
 * @param lng Longitude
 * @returns Um objeto de endereço ou null em caso de erro.
 */
export async function getAddressFromCoordinates(
  lat: number,
  lng: number,
): Promise<ReverseGeocodeAddress | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const response = await fetch(url);
    if (!response.ok) {
      console.error('Erro na resposta da API Nominatim');
      return null;
    }
    const data = await response.json();
    if (data && data.address) {
      return {
        road: data.address.road,
        suburb: data.address.suburb,
        city: data.address.city,
        state: data.address.state,
        postcode: data.address.postcode,
      };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar endereço:', error);
    return null;
  }
}
