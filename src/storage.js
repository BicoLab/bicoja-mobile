import * as SecureStore from 'expo-secure-store';

// Guarda valores pequenos no aparelho (token, tema, modo).
export async function getItem(key) {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function setItem(key, value) {
  try {
    if (value == null) await SecureStore.deleteItemAsync(key);
    else await SecureStore.setItemAsync(key, String(value));
  } catch {
    // Sem armazenamento seguro, o valor vale só enquanto o app estiver aberto.
  }
}
