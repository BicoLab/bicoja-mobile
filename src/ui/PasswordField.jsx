import { useState } from 'react';
import { Field } from './Field';

// Campo de senha com "Mostrar senha".
export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!visible}
      action={{
        icon: visible ? 'visibility-off' : 'visibility',
        label: visible ? 'Esconder senha' : 'Mostrar senha',
        onPress: () => setVisible(!visible),
      }}
      {...props}
    />
  );
}
