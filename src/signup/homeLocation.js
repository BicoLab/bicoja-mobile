import * as Location from 'expo-location';

// O ponto de partida do profissional: o endereço do cadastro ou, se o mapa não o achar, o lugar
// onde a pessoa está. No Android, até a busca do endereço exige a permissão de localização.
// Devolve { lat, lng }, { denied: true } sem a permissão, ou `null` se nada funcionar.
export async function homeLocation({ street, number, neighborhood, city, state, cep }) {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return { denied: true };

  const text = [street, number, neighborhood, city, state, cep].join(', ');
  const [found] = await Location.geocodeAsync(text).catch(() => []);
  if (found) return { lat: found.latitude, lng: found.longitude };

  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null);
  return position && { lat: position.coords.latitude, lng: position.coords.longitude };
}
