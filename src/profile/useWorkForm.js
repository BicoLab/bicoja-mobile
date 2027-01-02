import { useState } from 'react';
import { useApi } from '../api/ApiContext';
import { useSession } from '../session/SessionContext';
import { homeLocation } from '../signup/homeLocation';
import { validateWork } from '../signup/validate';

const MAX_RADIUS = 30;
const EMPTY = { skills: [], radiusKm: 5, availableDays: [], bio: null };

const DENIED = 'Para mostrar os pedidos perto da sua casa, o app precisa da sua localização. Permita nas configurações do celular e tente de novo.';
const NOT_FOUND = 'Não conseguimos achar sua localização. Ligue o GPS e tente de novo.';

// O formulário do trabalho, no cadastro e no perfil. `profile` é o perfil já salvo, se houver: o
// local dele é mantido. Sem perfil, o local sai do endereço da pessoa, e por isso pede a permissão.
export function useWorkForm({ profile, address, onSaved }) {
  const api = useApi();
  const { refreshMe } = useSession();
  // O servidor aceita até 50 km, mas a tela vai só até 30.
  const [values, setValues] = useState(() => (profile ? { ...profile, radiusKm: Math.min(profile.radiusKm, MAX_RADIUS) } : EMPTY));
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState(null); // { message, denied }
  const [saving, setSaving] = useState(false);

  function change(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function send() {
    const place = profile ? { lat: profile.lat, lng: profile.lng } : await homeLocation(address);
    if (!place) return setProblem({ message: NOT_FOUND });
    if (place.denied) return setProblem({ message: DENIED, denied: true });
    await api.saveProfessionalProfile({ ...values, ...place });
    await refreshMe();
    onSaved();
  }

  async function save() {
    const found = validateWork(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setProblem(null);
    setSaving(true);
    try {
      await send();
    } catch (error) {
      setProblem({ message: error.message });
    } finally {
      setSaving(false);
    }
  }

  return { values, errors, problem, saving, change, save };
}
