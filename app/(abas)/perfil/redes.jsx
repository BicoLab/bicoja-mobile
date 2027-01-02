import { useState } from 'react';
import { router } from 'expo-router';
import { useApi } from '../../../src/api/ApiContext';
import { useAsync } from '../../../src/api/useAsync';
import { NETWORKS } from '../../../src/profile/networks';
import { useSession } from '../../../src/session/SessionContext';
import { AsyncView } from '../../../src/ui/AsyncView';
import { Button } from '../../../src/ui/Button';
import { Field } from '../../../src/ui/Field';
import { Notice } from '../../../src/ui/Notice';
import { Screen } from '../../../src/ui/Screen';
import { Txt } from '../../../src/ui/Txt';

export default function SocialLinks() {
  const api = useApi();
  const { me } = useSession();
  const state = useAsync(() => api.publicProfile(me.id), [api, me.id]);

  return (
    <Screen title="Redes sociais" onBack={() => router.back()}>
      <AsyncView state={state} label="Carregando suas redes">
        {(profile) => <SocialForm profile={profile} />}
      </AsyncView>
    </Screen>
  );
}

// Separa os nomes prontos para enviar dos erros de cada campo.
function parseAll(texts) {
  const handles = {};
  const errors = {};
  for (const { key, parse } of NETWORKS) {
    try {
      handles[key] = parse(texts[key]);
    } catch (error) {
      errors[key] = error.message;
    }
  }
  return { handles, errors };
}

function SocialForm({ profile }) {
  const api = useApi();
  const [texts, setTexts] = useState(() => Object.fromEntries(NETWORKS.map(({ key, userKey }) => [key, profile[userKey] ?? ''])));
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [saving, setSaving] = useState(false);

  function change(key, text) {
    setTexts((current) => ({ ...current, [key]: text }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function save() {
    const parsed = parseAll(texts);
    setErrors(parsed.errors);
    setFailure(null);
    if (Object.keys(parsed.errors).length) return;
    setSaving(true);
    try {
      await api.saveSocial(parsed.handles);
      router.back();
    } catch (error) {
      setFailure(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Txt muted>Os links aparecem no seu perfil, para quem vê sua candidatura ou seu pedido. Para tirar um, apague o campo.</Txt>
      {NETWORKS.map(({ key, name, placeholder, help }) => (
        <Field
          key={key}
          label={name}
          value={texts[key]}
          error={errors[key]}
          help={help}
          placeholder={placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={(text) => change(key, text)}
        />
      ))}
      <Txt size="sm" muted>O Bico Já não publica nada nas suas redes e não lê suas mensagens.</Txt>
      {failure ? <Notice tone="er">{failure}</Notice> : null}
      <Button loading={saving} onPress={save}>Salvar</Button>
    </>
  );
}
