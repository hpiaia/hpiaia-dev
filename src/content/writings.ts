export const languages = ['en', 'pt-BR'] as const
type Language = (typeof languages)[number]

export const writingIndex = { en: undefined, 'pt-BR': 'pt-br' }

const articles = [
  {
    date: '2026-12-17',
    en: {
      slug: 'fake-job-interview',
      title: 'I followed a fake job interview all the way to the malware hidden in Git',
      description:
        'I knew it was a scam before I joined the call. With Claude, I traced how a simple cd could trigger a Git filter hidden in a ZIP file.',
    },
    'pt-BR': {
      slug: 'golpe-teste-tecnico',
      title: 'Segui uma falsa entrevista de emprego até o malware escondido no Git',
      description:
        'Eu já sabia que era golpe quando entrei na chamada. Com o Claude, investiguei como um simples cd poderia acionar um filtro do Git escondido no ZIP.',
    },
  },
] as const

export const writings = articles.flatMap((article) =>
  languages.map((lang) => ({
    ...article[lang],
    lang,
    date: article.date,
    translations: article,
  })),
)

export const findWriting = (slug?: string) => writings.find((post) => post.slug === slug)

export function writingLanguage(sub?: string): Language {
  return sub === writingIndex['pt-BR'] ? 'pt-BR' : (findWriting(sub)?.lang ?? 'en')
}

export function writingSlug(sub: string | undefined, lang: Language) {
  return findWriting(sub)?.translations[lang].slug ?? writingIndex[lang]
}
