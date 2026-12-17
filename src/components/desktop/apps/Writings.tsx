import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import { Scroll, StatusBar, Sunken } from '@/components/desktop/apps/shared'
import { findWriting, languages, writingIndex, writingLanguage, writingSlug, writings } from '@/content/writings'
import { pathOf } from '@/lib/apps'
import { navigate } from '@/lib/windows'

const GolpeTesteTecnico = dynamic(() => import('@/content/golpe-teste-tecnico'))
const FakeJobInterview = dynamic(() => import('@/content/fake-job-interview'))

const articles = {
  'golpe-teste-tecnico': <GolpeTesteTecnico />,
  'fake-job-interview': <FakeJobInterview />,
}

function link(slug?: string) {
  return {
    href: pathOf('writings', slug),
    onClick(event: React.MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      navigate('writings', slug)
    },
  }
}

function CopyLink({ slug, pt }: { slug: string; pt: boolean }) {
  const [result, setResult] = useState<'copied' | 'manual' | null>(null)
  const path = pathOf('writings', slug)
  const label = pt ? 'Copiar link' : 'Copy link'

  useEffect(() => {
    if (result !== 'copied') return
    const timer = setTimeout(() => setResult(null), 2000)
    return () => clearTimeout(timer)
  }, [result])

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + path)
      setResult('copied')
    } catch {
      setResult('manual')
    }
  }

  if (result === 'manual')
    return (
      <input
        aria-label={label}
        readOnly
        autoFocus
        onFocus={(event) => event.target.select()}
        className="w-full select-text"
        value={location.origin + path}
      />
    )
  return (
    <button type="button" onClick={copy} className="focus-dotted underline" aria-live="polite">
      {result ? (pt ? 'Link copiado' : 'Link copied') : label}
    </button>
  )
}

export function Writings({ sub }: { sub?: string }) {
  const post = findWriting(sub)
  const lang = writingLanguage(sub)
  const pt = lang === 'pt-BR'
  const list = writings.filter((item) => item.lang === lang)
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' })
  const heading = pt ? 'Artigos' : 'Writings'
  return (
    <>
      <nav lang={lang} aria-label={heading} className="flex flex-wrap items-center gap-2 px-2 py-1.5">
        {post && (
          <a className="px-3 py-1 bevel active:bevel-in" {...link(writingIndex[lang])}>
            ← {heading}
          </a>
        )}
        <div className="ml-auto flex gap-1">
          {languages.map((locale) => (
            <a
              key={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === lang ? 'page' : undefined}
              className={`focus-dotted px-3 py-1 active:bevel-in ${locale === lang ? 'bg-window bevel-in' : 'bevel'}`}
              {...link(writingSlug(sub, locale))}
            >
              {locale === 'en' ? 'English' : 'Português'}
            </a>
          ))}
        </div>
      </nav>
      <Sunken className="min-h-0 flex-1">
        <Scroll key={sub} className="px-4 py-6 @min-[640px]/desk:px-7">
          <div lang={lang} className="mx-auto max-w-[76ch] text-lg leading-relaxed [overflow-wrap:anywhere]">
            {post ? (
              <article className="space-y-4 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_code]:bg-face [&_code]:px-1 [&_code]:text-[0.9em] [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-2 [&_a]:underline">
                <time dateTime={post.date} className="text-muted">
                  {date.format(new Date(post.date))}
                </time>
                <h1 className="text-2xl leading-tight font-bold text-balance">{post.title}</h1>
                {articles[post.slug]}
              </article>
            ) : (
              <>
                <h1 className="text-2xl font-bold">{heading}</h1>
                {list.map((item) => (
                  <section key={item.slug} className="mt-5 border-t border-muted pt-4">
                    <time dateTime={item.date} className="text-sm text-muted">
                      {date.format(new Date(item.date))}
                    </time>
                    <h2 className="my-1 text-xl leading-tight font-bold text-balance">
                      <a className="text-[#0000ee] underline dark:text-[#8ab4ff]" {...link(item.slug)}>
                        {item.title}
                      </a>
                    </h2>
                    <p>{item.description}</p>
                  </section>
                ))}
              </>
            )}
          </div>
        </Scroll>
      </Sunken>
      <StatusBar
        cells={[
          post ? (
            <CopyLink key={post.slug} slug={post.slug} pt={pt} />
          ) : (
            `${list.length} ${pt ? 'artigo' : 'article'}${list.length === 1 ? '' : 's'}`
          ),
          lang,
        ]}
      />
    </>
  )
}
