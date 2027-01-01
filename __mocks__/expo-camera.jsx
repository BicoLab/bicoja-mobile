// Câmera falsa para os testes: a permissão está dada e cada foto tem um endereço diferente.
// Um teste muda a permissão com `useCameraPermissions.mockReturnValue([permissão, pedir, conferir])`.
import { useEffect, useImperativeHandle } from 'react';
import { View } from 'react-native';

export const GRANTED = { granted: true, canAskAgain: true, status: 'granted' };
export const useCameraPermissions = jest.fn(() => [GRANTED, jest.fn(), jest.fn()]);

let taken = 0;
export const takePictureAsync = jest.fn(async () => ({ uri: `file:///camera-${++taken}.jpg`, width: 3000, height: 4000 }));

export function CameraView({ ref, facing, onCameraReady }) {
  useImperativeHandle(ref, () => ({ takePictureAsync }));
  useEffect(() => onCameraReady?.(), []);
  return <View testID={`camera-${facing}`} />;
}
