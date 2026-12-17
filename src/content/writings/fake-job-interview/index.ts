import dynamic from 'next/dynamic'

export const fakeJobInterview = {
  date: '2026-12-17',
  icon: 'fake-job-interview/icon.svg',
  en: {
    slug: 'fake-job-interview',
    title: 'I followed a fake job interview all the way to the malware hidden in Git',
    description:
      'I found a Git filter in the ZIP. Depending on my shell prompt, entering the project directory could trigger it.',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/en')),
  },
  'pt-BR': {
    slug: 'golpe-teste-tecnico',
    title: 'Segui uma falsa entrevista de emprego até o malware escondido no Git',
    description:
      'Encontrei um filtro do Git no ZIP. Dependendo da configuração do terminal, entrar na pasta já podia acionar o filtro.',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/pt-BR')),
  },
} as const
