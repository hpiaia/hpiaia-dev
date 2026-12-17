import { fakeJobInterview } from '@/content/writings/fake-job-interview'

export const languages = ['en', 'pt-BR'] as const
type Language = (typeof languages)[number]

export const writingIndex = { en: undefined, 'pt-BR': 'pt-br' }

const articles = [fakeJobInterview]

export const writings = articles.flatMap((article) =>
  languages.map((lang) => ({
    ...article[lang],
    lang,
    date: article.date,
    icon: article.icon,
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
