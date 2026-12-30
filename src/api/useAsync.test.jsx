import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useAsync } from './useAsync';

test('carrega, guarda o erro e mantém os dados ao repetir', async () => {
  const fn = jest.fn().mockResolvedValueOnce('a').mockRejectedValueOnce(new Error('sem rede')).mockResolvedValue('b');
  const { result } = await renderHook(() => useAsync(fn));
  await waitFor(() => expect(result.current).toMatchObject({ data: 'a', error: null, loading: false }));

  await act(() => result.current.reload());
  await waitFor(() => expect(result.current).toMatchObject({ data: 'a', error: { message: 'sem rede' }, loading: false }));

  await act(() => result.current.reload());
  await waitFor(() => expect(result.current).toMatchObject({ data: 'b', error: null, loading: false }));
});
