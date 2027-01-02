import { instagramHandle, linkedinHandle } from './socialHandles';

// As redes que o perfil pode mostrar. `userKey` é o campo do perfil público.
export const NETWORKS = [
  {
    key: 'linkedin',
    userKey: 'linkedinUser',
    name: 'LinkedIn',
    parse: linkedinHandle,
    show: (user) => `linkedin.com/in/${user}`,
    url: (user) => `https://www.linkedin.com/in/${user}`,
    placeholder: 'seu-nome',
    help: 'Cole o link do perfil ou escreva só o final dele, depois de /in/.',
  },
  {
    key: 'instagram',
    userKey: 'instagramUser',
    name: 'Instagram',
    parse: instagramHandle,
    show: (user) => `@${user}`,
    url: (user) => `https://www.instagram.com/${user}`,
    placeholder: 'seunome',
    help: 'Cole o link do perfil ou escreva o nome de usuário.',
  },
];
