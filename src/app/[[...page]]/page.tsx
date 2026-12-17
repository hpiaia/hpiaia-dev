import type { Metadata } from 'next'

import { Computer } from '@/components/Computer'
import { albums } from '@/content/albums'
import { resume } from '@/content/resume'
import { findWriting, writingIndex, writingLanguage, writingSlug, writings } from '@/content/writings'
import { apps, parsePath, pathOf } from '@/lib/apps'
import { canonical, jsonLd, pageDescription, pageTitle, share, unindexed } from '@/lib/seo'

type Props = { params: Promise<{ page?: string[] }> }

export const dynamicParams = false

export function generateStaticParams() {
  return [
    { page: [] },
    ...apps.map((a) => ({ page: [a.key] })),
    ...resume.jobs.map((job) => ({ page: ['work', job.slug] })),
    { page: ['writings', writingIndex['pt-BR']] },
    ...writings.map((post) => ({ page: ['writings', post.slug] })),
    ...albums.map((album) => ({ page: ['winamp', album.slug] })),
  ]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key, sub } = parsePath((await params).page) ?? { key: 'about' as const }
  const home = key === 'about'
  const title = pageTitle(key, sub)
  const description = pageDescription(key, sub)
  const url = canonical(key, sub)
  const post = key === 'writings' ? findWriting(sub) : undefined
  const images = post
    ? [{ url: `/writings/${post.slug}/cover.png`, width: 1200, height: 630, alt: post.title }]
    : share.openGraph.images
  const languages =
    key === 'writings'
      ? {
          en: pathOf(key, writingSlug(sub, 'en')),
          'pt-BR': pathOf(key, writingSlug(sub, 'pt-BR')),
          'x-default': pathOf(key, writingSlug(sub, 'en')),
        }
      : undefined
  return {
    // The home title is already complete, so it skips the "· Humberto Piaia" template
    title: home ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages },
    openGraph:
      key === 'writings'
        ? {
            ...(post ? { type: 'article', publishedTime: post.date } : { type: 'website' }),
            title,
            description,
            url,
            siteName: share.openGraph.siteName,
            images,
            locale: writingLanguage(sub) === 'en' ? 'en_US' : 'pt_BR',
          }
        : { ...share.openGraph, title, description, url },
    twitter: { ...share.twitter, title, description, images },
    ...(unindexed.includes(key) && { robots: { index: false, follow: true } }),
  }
}

export default async function Home({ params }: Props) {
  const route = parsePath((await params).page) ?? { key: 'about' as const }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(route.key, route.sub) }} />
      <Computer initial={route} />
    </>
  )
}
