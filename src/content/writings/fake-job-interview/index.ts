import dynamic from 'next/dynamic'

export const fakeJobInterview = {
  date: '2026-12-17',
  en: {
    slug: 'fake-job-interview',
    title: 'I followed a fake job interview all the way to the malware hidden in Git',
    description:
      'Junior asked me to download a ZIP from GitHub before the interview. What could go wrong if I just typed cd to look around?',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/en')),
  },
  'pt-BR': {
    slug: 'golpe-teste-tecnico',
    title: 'Segui uma falsa entrevista de emprego até o malware escondido no Git',
    description:
      'Antes da entrevista, o Junior me pediu pra baixar um ZIP do GitHub. O que podia dar errado se eu só entrasse na pasta pelo terminal?',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/pt-BR')),
  },
} as const
