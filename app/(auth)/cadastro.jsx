import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useApi } from '../../src/api/ApiContext';
import { onlyDigits } from '../../src/format';
import { useMode } from '../../src/session/ModeContext';
import { useSession } from '../../src/session/SessionContext';
import { AddressStep } from '../../src/signup/steps/AddressStep';
import { ChoiceStep } from '../../src/signup/steps/ChoiceStep';
import { PersonalStep } from '../../src/signup/steps/PersonalStep';
import { WorkStep } from '../../src/signup/steps/WorkStep';
import { parseDate, serverErrors, validateAddress, validatePersonal } from '../../src/signup/validate';
import { Button } from '../../src/ui/Button';
import { Notice } from '../../src/ui/Notice';
import { Screen } from '../../src/ui/Screen';
import { Stepper } from '../../src/ui/Stepper';

const STEPS = ['Dados pessoais', 'Endereço', 'Documentos', 'Trabalho', 'Escolha'];
const [PERSONAL, ADDRESS, DOCUMENTS, WORK, CHOICE] = [1, 2, 3, 4, 5];
const PERSONAL_FIELDS = ['name', 'cpf', 'birthDate', 'phone', 'email', 'password'];

const EMPTY = {
  name: '', cpf: '', birthDate: '', phone: '', email: '', password: '',
  cep: '', street: '', number: '', complement: '', neighborhood: '', city: 'Cuiabá', state: 'MT',
};

const toAddress = ({ cep, street, number, complement, neighborhood, city, state }) => ({
  cep, street: street.trim(), number: number.trim(), complement: complement.trim() || null, neighborhood: neighborhood.trim(), city: city.trim(), state,
});

const toAccount = (values) => ({
  name: values.name.trim(),
  cpf: onlyDigits(values.cpf),
  birthDate: parseDate(values.birthDate),
  phone: onlyDigits(values.phone),
  email: values.email.trim(),
  password: values.password,
  address: toAddress(values),
});

// A conta é criada no fim do endereço, porque as fotos e o trabalho só podem ser enviados por quem
// já entrou. Dali em diante não dá mais para voltar aos dados.
export default function SignUp() {
  const api = useApi();
  const { me, login } = useSession();
  const { setMode } = useMode();
  const [step, setStep] = useState(PERSONAL);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [saving, setSaving] = useState(false);

  const canGoBack = !saving && [PERSONAL, ADDRESS, WORK].includes(step);

  function back() {
    if (step === PERSONAL) router.back();
    else setStep(step - 1);
  }

  // O botão voltar do Android muda de etapa, em vez de fechar o cadastro e perder o que foi escrito.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) back();
      return true;
    });
    return () => subscription.remove();
  });

  const field = (name, mask = (text) => text) => ({
    value: values[name],
    error: errors[name],
    onChangeText: (text) => {
      setValues((current) => ({ ...current, [name]: mask(text) }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  function goToAddress() {
    const found = validatePersonal(values, Date.now());
    setErrors(found);
    if (!Object.keys(found).length) setStep(ADDRESS);
  }

  function showRefusal(error) {
    const found = serverErrors(error);
    setErrors(found);
    if (PERSONAL_FIELDS.some((name) => found[name])) setStep(PERSONAL);
    else if (!Object.keys(found).length) setFailure(error.message);
  }

  async function createAccount() {
    const found = validateAddress(values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;

    const account = toAccount(values);
    setSaving(true);
    try {
      await api.register(account);
    } catch (error) {
      showRefusal(error);
      setSaving(false);
      return;
    }
    try {
      await login(account.email, account.password);
      setStep(DOCUMENTS);
    } catch {
      // A conta já existe: repetir o cadastro daria "CPF já cadastrado".
      router.replace({ pathname: '/entrar', params: { criada: '1', email: account.email } });
    } finally {
      setSaving(false);
    }
  }

  function choose(mode) {
    setMode(mode);
    router.replace('/');
  }

  if (step >= DOCUMENTS && !me) return <Redirect href="/entrar" />;

  const footer = {
    [PERSONAL]: <Button onPress={goToAddress}>Continuar</Button>,
    [ADDRESS]: <Button loading={saving} onPress={createAccount}>Criar minha conta</Button>,
    [DOCUMENTS]: <Button onPress={() => setStep(WORK)}>Continuar</Button>,
  }[step];

  return (
    <Screen title="Criar conta" onBack={canGoBack ? back : undefined} footer={footer} scrollKey={step}>
      <Stepper steps={STEPS} current={step} />
      {step === PERSONAL ? <PersonalStep field={field} /> : null}
      {step === ADDRESS ? <AddressStep field={field} /> : null}
      {/* A câmera entra na Tarefa 4 (DocumentsStep). */}
      {step === DOCUMENTS ? <Notice>Sua conta foi criada. A foto do documento e a selfie ainda não podem ser enviadas nesta versão do app.</Notice> : null}
      {step === WORK ? <WorkStep address={toAddress(values)} onDone={() => setStep(CHOICE)} /> : null}
      {step === CHOICE ? <ChoiceStep canWork={me.canWork} onChoose={choose} /> : null}
      {failure ? <Notice tone="er">{failure}</Notice> : null}
    </Screen>
  );
}
