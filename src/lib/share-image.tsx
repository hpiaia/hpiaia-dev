import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { resume } from '@/content/resume'
import { site } from '@/content/site'

const file = (path: string) => readFile(join(process.cwd(), 'public', path))

const raised = 'inset -2px -2px #0a0a0a, inset 2px 2px #ffffff, inset -4px -4px #808080, inset 4px 4px #dfdfdf'

type Article = { title: string; description: string; icon: string }

export async function shareImage(post?: Article) {
  const [regular, bold, illustration] = await Promise.all([
    file('fonts/Inter-Regular.ttf'),
    file('fonts/Inter-Bold.ttf'),
    post ? readFile(join(process.cwd(), 'src/content/writings', post.icon)) : file('avatar.jpg'),
  ])
  const src = `data:image/${post ? 'svg+xml' : 'jpeg'};base64,${illustration.toString('base64')}`

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#008080', padding: 56 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          background: '#c0c0c0',
          padding: 6,
          boxShadow: raised,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 44,
            padding: '0 14px',
            color: '#fff',
            fontSize: 24,
            fontWeight: 700,
            background: 'linear-gradient(90deg, #000080, #1084d0)',
          }}
        >
          {post ? 'Writings' : 'About Me'} - hpiaia97
        </div>
        <div
          style={{
            display: 'flex',
            flex: 1,
            alignItems: 'center',
            gap: 48,
            background: '#fff',
            marginTop: 6,
            padding: 48,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders the embedded image directly. */}
          <img src={src} width={280} height={280} style={post ? undefined : { border: '3px solid #000' }} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                ...(post ? { fontSize: 40, lineHeight: 1.13, letterSpacing: -0.8, width: 580 } : { fontSize: 68 }),
                fontWeight: 700,
                color: '#000',
              }}
            >
              {post?.title ?? site.name}
            </div>
            {post && (
              <div style={{ fontSize: 25, color: '#404040', maxWidth: 640, lineHeight: 1.35 }}>{post.description}</div>
            )}
            <div style={{ fontSize: post ? 30 : 34, color: '#000080', fontWeight: 700 }}>
              {post ? site.name : resume.role}
            </div>
            {!post && (
              <div style={{ fontSize: 26, color: '#404040', maxWidth: 640, lineHeight: 1.35 }}>
                TypeScript · React · Node.js · Go · AWS
              </div>
            )}
            <div style={{ fontSize: 26, color: '#808080' }}>hpiaia.dev</div>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: bold, weight: 700, style: 'normal' },
      ],
    },
  )
}
