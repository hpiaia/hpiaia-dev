'use client'

import { Crt } from '@/components/3d/Crt'
import { CrtScene } from '@/components/3d/CrtScene'
import { Desktop } from '@/components/desktop/Desktop'
import { ui } from '@/components/desktop/icons'
import type { AppKey } from '@/lib/apps'
import { useSetting } from '@/lib/settings'
import { switchView } from '@/lib/windows'

type Props = { initial: { key: AppKey; sub?: string } }

// The monitor screen is 1610x1300 css px; the desktop renders at a lower size and is scaled up so text stays legible
const zoom = 2.1

export function Computer({ initial }: Props) {
  const view = useSetting('view')

  if (view === 'screen')
    return (
      <main className="h-dvh w-full">
        <Desktop view={view} initial={initial} />
      </main>
    )

  return (
    <main className="relative h-dvh w-full bg-[#151516]">
      <CrtScene>
        <Crt className="crt--desk h-full rounded-lg">
          <div
            style={{ width: `${100 / zoom}%`, height: `${100 / zoom}%`, transform: `scale(${zoom})` }}
            className="origin-top-left"
          >
            <Desktop view={view} initial={initial} />
          </div>
        </Crt>
      </CrtScene>
      <button
        type="button"
        onClick={() => switchView('screen')}
        className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-face px-3 py-1.5 text-ink bevel active:bevel-in active:[&>*]:translate-x-px active:[&>*]:translate-y-px"
      >
        <span className="flex items-center gap-1.5">
          <ui.cube className="size-4" />
          Back to the screen
        </span>
      </button>
    </main>
  )
}
