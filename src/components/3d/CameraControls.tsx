import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, type ComponentProps } from 'react'

type Props = ComponentProps<typeof OrbitControls> & { light: boolean }

// Pixel budgets apply only to WebGL. The monitor is a separate HTML layer.
const budgets = [640 * 360, 960 * 540, 1280 * 720, 1600 * 900, 1920 * 1080]
const idle = 2560 * 1440

export function CameraControls({ light, ...props }: Props) {
  const invalidate = useThree((state) => state.invalidate)
  const motion = useRef({ dragging: false, changed: false, level: light ? 1 : 3, count: 0, elapsed: 0 })

  // OrbitControls updates at -1, including its final damping frames after pointer-up.
  useFrame(({ size, viewport, setDpr }, delta) => {
    const m = motion.current
    const moving = m.dragging || m.changed
    m.changed = false
    const max = light ? 2 : budgets.length - 1
    if (!moving) {
      m.elapsed = m.count = 0
    } else {
      // The first delta after an idle period includes the time spent waiting for input.
      if (m.count > 0) m.elapsed += delta
      m.count++
      if (m.count >= 6) {
        const average = m.elapsed / (m.count - 1)
        if (average > 0.08) m.level = Math.max(0, m.level - 2)
        else if (average > 1 / 30) m.level = Math.max(0, m.level - 1)
        else if (average < 1 / 55) m.level = Math.min(max, m.level + 1)
        m.elapsed = m.count = 0
      }
    }
    const pixels = moving ? budgets[m.level] : light ? budgets[3] : idle
    const dpr = Math.min(window.devicePixelRatio, light ? 1 : 1.5, Math.sqrt(pixels / (size.width * size.height)))
    if (viewport.dpr !== dpr) setDpr(dpr)
  }, -0.5)

  return (
    <OrbitControls
      {...props}
      enableDamping
      dampingFactor={0.18}
      onStart={() => {
        motion.current.dragging = true
      }}
      onChange={() => {
        motion.current.changed = true
      }}
      onEnd={() => {
        motion.current.dragging = false
        invalidate()
      }}
    />
  )
}
