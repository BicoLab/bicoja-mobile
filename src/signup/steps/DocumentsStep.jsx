import { useState } from 'react';
import { Image, View } from 'react-native';
import { useApi } from '../../api/ApiContext';
import { CameraCapture } from '../../camera/CameraCapture';
import { useSession } from '../../session/SessionContext';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { FieldError } from '../../ui/FieldError';
import { Icon } from '../../ui/Icon';
import { Notice } from '../../ui/Notice';
import { Segmented } from '../../ui/Segmented';
import { Txt } from '../../ui/Txt';

const DOCUMENTS = ['RG', 'CNH'].map((type) => ({ value: type, label: type }));

const CAMERA = {
  document: {
    facing: 'back',
    title: 'Foto do documento',
    hint: 'Fotografe a frente, com a sua foto aparecendo e sem cortar as bordas.',
    reason: 'Para fotografar seu documento, o app precisa da câmera. Permita o acesso à câmera nas configurações do celular.',
  },
  selfie: {
    facing: 'front',
    title: 'Selfie',
    hint: 'Mostre o rosto inteiro, sem boné nem óculos escuros.',
    reason: 'Para tirar sua selfie, o app precisa da câmera. Permita o acesso à câmera nas configurações do celular.',
  },
};

// Uma das fotos pedidas. `photo`: { uri, sending, sent, error } ou nada, se ainda não foi tirada.
function PhotoCard({ icon, title, help, takeLabel, photo, onTake, onResend }) {
  const { colors, space, radius } = useTheme();
  const status = photo?.sending ? 'Enviando a foto' : photo?.sent ? 'Foto enviada' : help;

  return (
    <Card style={{ gap: space.e3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.e3 }}>
        {photo ? (
          <Image source={{ uri: photo.uri }} accessibilityIgnoresInvertColors style={{ width: 56, height: 72, borderRadius: radius.sm, backgroundColor: colors.superficie3 }} />
        ) : (
          <Icon name={icon} size={32} color={colors.textoSec} />
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <Txt bold>{title}</Txt>
          <Txt size="sm" muted accessibilityLiveRegion="polite">{status}</Txt>
        </View>
        {photo?.sent ? <Icon name="check-circle" color={colors.ok} /> : null}
      </View>
      {photo?.error ? <FieldError>{photo.error}</FieldError> : null}
      {photo?.error ? <Button onPress={onResend}>Enviar de novo</Button> : null}
      <Button variant="secundario" icon="photo-camera" loading={photo?.sending} onPress={onTake}>{photo ? 'Tirar outra foto' : takeLabel}</Button>
    </Card>
  );
}

// Documento (RG ou CNH) e selfie. Cada foto é enviada assim que é tirada.
export function DocumentsStep({ onDone }) {
  const api = useApi();
  const { refreshMe } = useSession();
  const { space } = useTheme();
  const [type, setType] = useState('RG');
  const [photos, setPhotos] = useState({});
  const [open, setOpen] = useState(null); // 'document', 'selfie' ou nada
  const [missing, setMissing] = useState(false);
  const [failure, setFailure] = useState(null);
  const [finishing, setFinishing] = useState(false);

  const sending = Boolean(photos.document?.sending || photos.selfie?.sending);
  const setPhoto = (slot, photo) => setPhotos((current) => ({ ...current, [slot]: photo }));

  async function send(slot, uri) {
    setOpen(null);
    setMissing(false);
    setPhoto(slot, { uri, sending: true });
    try {
      await api.uploadDocument(slot === 'selfie' ? 'SELFIE' : type, { uri });
      setPhoto(slot, { uri, sent: true });
    } catch (error) {
      setPhoto(slot, { uri, error: error.message });
    }
  }

  function changeType(next) {
    if (next === type) return;
    setType(next);
    setPhoto('document', undefined);
  }

  async function finish() {
    setFailure(null);
    const complete = Boolean(photos.document?.sent && photos.selfie?.sent);
    setMissing(!complete);
    if (!complete) return;
    setFinishing(true);
    try {
      await refreshMe();
      onDone?.();
    } catch (error) {
      setFailure(error.message);
    } finally {
      setFinishing(false);
    }
  }

  const card = (slot) => ({ photo: photos[slot], onTake: () => setOpen(slot), onResend: () => send(slot, photos[slot].uri) });

  return (
    <>
      <Txt muted>As fotos confirmam que você é você. Elas protegem quem contrata e quem trabalha.</Txt>
      <View style={{ gap: space.e2 }}>
        <Txt bold>Qual documento?</Txt>
        <Segmented label="Qual documento?" options={DOCUMENTS} value={type} disabled={sending} onChange={changeType} />
      </View>
      <PhotoCard icon="badge" title="Foto do documento" help="Frente, com a foto aparecendo" takeLabel="Tirar foto do documento" {...card('document')} />
      <PhotoCard icon="face" title="Selfie" help="Rosto inteiro, sem boné nem óculos escuros" takeLabel="Tirar selfie" {...card('selfie')} />
      {missing ? <FieldError>Envie as duas fotos para continuar.</FieldError> : null}
      {failure ? <Notice tone="er">{failure}</Notice> : null}
      <Button disabled={sending} loading={finishing} onPress={finish}>Continuar</Button>
      {open ? <CameraCapture {...CAMERA[open]} onPhoto={({ uri }) => send(open, uri)} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
