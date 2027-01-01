import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Modal } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button } from '../ui/Button';
import { FieldError } from '../ui/FieldError';
import { Notice } from '../ui/Notice';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';
import { resizePhoto } from './resizePhoto';

// Foto tirada na hora, só pela câmera, nunca pela galeria. Abre em tela cheia.
// facing: 'back' (documento, chegada) ou 'front' (selfie). `reason` diz por que o app precisa da
// câmera. `onPhoto` recebe { uri } já reduzida; quem usa fecha a câmera.
export function CameraCapture({ facing, title, hint, reason, onPhoto, onClose }) {
  const [permission, ask, check] = useCameraPermissions();
  const camera = useRef(null);
  const [ready, setReady] = useState(false);
  const [taking, setTaking] = useState(false);
  const [problem, setProblem] = useState(null);

  const firstTime = permission?.status === 'undetermined';
  useEffect(() => {
    if (firstTime) ask();
  }, [firstTime]);

  // Ao voltar das configurações do celular, confere se a permissão foi dada.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, [check]);

  async function take() {
    setTaking(true);
    setProblem(null);
    try {
      const { uri } = await camera.current.takePictureAsync();
      onPhoto(await resizePhoto(uri));
    } catch {
      setProblem('Não foi possível tirar a foto. Tente de novo.');
    } finally {
      setTaking(false);
    }
  }

  function content() {
    if (!permission || firstTime) return <ActivityIndicator accessibilityLabel="Abrindo a câmera" />;
    if (!permission.granted) {
      return <Notice tone="at" actionLabel="Abrir configurações" onAction={() => Linking.openSettings()}>{reason}</Notice>;
    }
    return (
      <CameraView
        ref={camera}
        facing={facing}
        style={{ flex: 1 }}
        onCameraReady={() => setReady(true)}
        onMountError={() => setProblem('Não foi possível abrir a câmera. Feche outros apps que usam a câmera e tente de novo.')}
      />
    );
  }

  const footer = permission?.granted ? (
    <>
      {problem ? <FieldError>{problem}</FieldError> : <Txt muted>{hint}</Txt>}
      <Button icon="photo-camera" disabled={!ready} loading={taking} onPress={take}>Tirar foto</Button>
    </>
  ) : null;

  return (
    <Modal visible animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Screen title={title} onBack={onClose} footer={footer} fixed>{content()}</Screen>
    </Modal>
  );
}
