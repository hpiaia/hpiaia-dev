'use client'

import dynamic from 'next/dynamic'

import { About } from '@/components/desktop/apps/About'
import { Contact } from '@/components/desktop/apps/Contact'
import { Credits } from '@/components/desktop/apps/Credits'
import { Cv } from '@/components/desktop/apps/Cv'
import { Display } from '@/components/desktop/apps/Display'
import { Music } from '@/components/desktop/apps/Music'
import { Sunken } from '@/components/desktop/apps/shared'
import { Skills } from '@/components/desktop/apps/Skills'
import { Work } from '@/components/desktop/apps/Work'
import { Writings } from '@/components/desktop/apps/Writings'
import { findAlbum } from '@/content/albums'
import { resume } from '@/content/resume'
import { app } from '@/lib/apps'
import { pageTitle } from '@/lib/seo'
import { companies } from '@/lib/utils'
import { close, open, type Win } from '@/lib/windows'

const Terminal = dynamic(() => import('@/components/desktop/apps/Terminal'), { ssr: false })

export function windowTitle(win: Win) {
  if (win.key === 'writings' && win.sub) return pageTitle(win.key, win.sub)
  const job = win.key === 'work' && resume.jobs.find((j) => j.slug === win.sub)
  if (job) return `Exploring - ${companies(job)}`
  const album = win.key === 'winamp' && findAlbum(win.sub)
  if (album) return `Winamp - ${album.artist} - ${album.title}`
  return app(win.key).title
}

export function AppView({ win, focused }: { win: Win; focused: boolean }) {
  switch (win.key) {
    case 'about':
      return <About />
    case 'work':
      return <Work sub={win.sub} />
    case 'cv':
      return <Cv />
    case 'terminal':
      return (
        <Sunken className="min-h-0 flex-1 !bg-black">
          <Terminal active={focused} onExit={() => close('terminal')} onApp={(key, sub) => open(key, sub)} />
        </Sunken>
      )
    case 'skills':
      return <Skills />
    case 'contact':
      return <Contact />
    case 'writings':
      return <Writings sub={win.sub} />
    case 'music':
      return <Music />
    case 'winamp':
      return null
    case 'credits':
      return <Credits />
    case 'display':
      return <Display />
  }
}
