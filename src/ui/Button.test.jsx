import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button } from './Button';

test('loading_disablesAndIgnoresPress', async () => {
  const onPress = jest.fn();
  await render(<Button loading onPress={onPress}>Candidatar-se</Button>);
  const button = screen.getByRole('button', { name: 'Candidatar-se' });
  expect(button).toBeDisabled();
  expect(button).toBeBusy();
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});

test('pressiona quando livre', async () => {
  const onPress = jest.fn();
  await render(<Button onPress={onPress}>Publicar anúncio</Button>);
  await fireEvent.press(screen.getByRole('button', { name: 'Publicar anúncio' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
