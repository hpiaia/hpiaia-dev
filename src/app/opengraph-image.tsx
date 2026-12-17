import { resume } from '@/content/resume'
import { site } from '@/content/site'
import { shareImage } from '@/lib/share-image'

export const alt = `${site.name}, ${resume.role}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return shareImage()
}
