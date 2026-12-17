import { notFound } from 'next/navigation'

import { findWriting, writings } from '@/content/writings'
import { shareImage } from '@/lib/share-image'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return writings.map(({ slug }) => ({ slug }))
}

export async function GET(_request: Request, { params }: RouteContext<'/writings/[slug]/cover.png'>) {
  const post = findWriting((await params).slug)
  if (!post) notFound()

  return shareImage(post)
}
