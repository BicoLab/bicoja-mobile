import { renderHook } from '@testing-library/react-native';
import { usePolling } from './usePolling';

let mockFocused = true;
jest.mock('expo-router', () => ({
  useFocusEffect: (effect) => require('react').useEffect(() => (mockFocused ? effect() : undefined), [effect, mockFocused]),
}));

beforeEach(() => {
  mockFocused = true;
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

test('chama a cada intervalo e para fora de foco', async () => {
  const fn = jest.fn().mockResolvedValue();
  const { rerender } = await renderHook(() => usePolling(fn, 5000, true));
  expect(fn).not.toHaveBeenCalled();
  await jest.advanceTimersByTimeAsync(10000);
  expect(fn).toHaveBeenCalledTimes(2);

  mockFocused = false;
  await rerender();
  await jest.advanceTimersByTimeAsync(10000);
  expect(fn).toHaveBeenCalledTimes(2);
});

test('não chama desligado, nem empilha consultas, e segue depois de um erro', async () => {
  const off = jest.fn();
  await renderHook(() => usePolling(off, 5000, false));
  let fail;
  const slow = jest.fn(() => new Promise((resolve, reject) => { fail = reject; }));
  await renderHook(() => usePolling(slow, 5000, true));

  await jest.advanceTimersByTimeAsync(15000);
  expect(off).not.toHaveBeenCalled();
  expect(slow).toHaveBeenCalledTimes(1);

  fail(new Error('sem rede'));
  await jest.advanceTimersByTimeAsync(5000);
  expect(slow).toHaveBeenCalledTimes(2);
});
