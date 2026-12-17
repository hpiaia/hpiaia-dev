import dynamic from 'next/dynamic'

export const fakeJobInterview = {
  date: '2026-12-17',
  icon: 'fake-job-interview/icon.svg',
  en: {
    slug: 'fake-job-interview',
    title: 'I followed a fake job interview all the way to the malware hidden in Git',
    description: 'How a Git filter could execute code without me ever running the project.',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/en')),
  },
  'pt-BR': {
    slug: 'golpe-teste-tecnico',
    title: 'Segui uma falsa entrevista de emprego até o malware escondido no Git',
    description: 'Como um filtro do Git podia executar código sem que eu rodasse o projeto.',
    Content: dynamic(() => import('@/content/writings/fake-job-interview/pt-BR')),
  },
} as const
