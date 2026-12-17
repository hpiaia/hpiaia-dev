'use client'

import { BakeShadows, Center, ContactShadows, Environment, Html, useCursor, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import {
  type Group,
  Matrix4,
  type Mesh,
  MeshStandardMaterial,
  type PerspectiveCamera,
  Shape,
  type Material,
} from 'three'

import { CameraControls } from '@/components/3d/CameraControls'
import { Wall } from '@/components/3d/Wall'
import { pauseWinamp } from '@/components/desktop/apps/winamp/media'
import { useMobile, usePortrait } from '@/lib/hooks'
import { buttonClick, powerOff, powerOn } from '@/lib/power'
import { printedMaterial } from '@/lib/print'
import { setSetting, useSetting } from '@/lib/settings'
import { monitorFilter, monitorFilters } from '@/lib/monitor'

const scene = {
  file: '/models/desk.glb',
  hdr: '/hdr/room.jpg',
  hdrRotation: 0,
  mobileFile: '/models/desk-mobile.glb',
  background: '#151516',
  wall: { z: -1.8, color: '#4a4a4d' },
  scale: 5,
  rotation: [0, -Math.PI / 2, 0] as [number, number, number],
  screen: {
    position: [0.028, 0.9395, 0] as [number, number, number],
    rotation: [0, Math.PI / 2, 0] as [number, number, number],
    scale: 0.076 / 400, // Preserve drei Html’s original world units per CSS pixel.
    width: 1610,
    height: 1300,
  },
  debug: false,
  power: {
    button: [0.7465, 0.856, 0.35] as [number, number, number],
    size: [0.099, 0.068] as [number, number],
    led: [0.683, 0.857, 0.35] as [number, number, number],
  },
  buttons: {
    first: [-0.722, 0.852, 0.35] as [number, number, number],
    step: 0.08,
    size: [0.075, 0.03] as [number, number],
    radius: 0.008,
    led: 0.032,
  },
  floor: -2.44,
  camera: { position: [0, 2.3, 5.4] as [number, number, number], fov: 32 },
  portrait: { fov: 46, zoom: 1.15 },
  target: [0, 1.45, 0] as [number, number, number],
  distance: { min: 3.5, max: 5.5 },
  polar: { min: Math.PI / 2 - 0.35, max: Math.PI / 2 + 0.05 },
  azimuth: 0.3,
}

function Frame({ portrait }: { portrait: boolean }) {
  const get = useThree((state) => state.get)
  useEffect(() => {
    const { invalidate } = get()
    const camera = get().camera as PerspectiveCamera
    const [x, y, z] = scene.camera.position
    camera.fov = portrait ? scene.portrait.fov : scene.camera.fov
    camera.position.set(x, y, portrait ? z * scene.portrait.zoom : z)
    camera.updateProjectionMatrix()
    invalidate()
  }, [get, portrait])
  return null
}

// Project the desktop in one step so embedded browsers don't have to preserve nested CSS perspective.
function Monitor({ children }: React.PropsWithChildren) {
  const group = useRef<Group>(null)
  const screen = useRef<HTMLDivElement>(null)
  const invalidate = useThree((state) => state.invalidate)
  const matrix = useRef(new Matrix4())
  const { width, height, position, rotation, scale } = scene.screen
  const pixels = useMemo(
    () => new Matrix4().makeScale(1, -1, 1).setPosition(-width / 2, height / 2, 0),
    [width, height],
  )

  useFrame(({ camera, size }) => {
    if (!screen.current?.parentElement || !group.current) return
    camera.updateMatrixWorld()
    group.current.updateWorldMatrix(true, false)
    const focalLength = (camera.projectionMatrix.elements[5] * size.height) / 2
    const projection = matrix.current
    projection
      .makeScale(1, -1, 1)
      .multiply(camera.matrixWorldInverse)
      .multiply(group.current.matrixWorld)
      .multiply(pixels)
    // Anchor the top-left corner at CSS z=0, keeping relative depth for the tilted screen.
    const depth = -projection.elements[14]
    projection.multiplyScalar(focalLength / depth)
    projection.elements[14] = 0
    projection.elements[15] = 1
    screen.current.parentElement.style.perspective = `${focalLength}px`
    screen.current.style.visibility = 'visible'
    screen.current.style.transform = `matrix3d(${projection.elements.join(',')})`
  })

  return (
    <group position={position} rotation={rotation} scale={scale} ref={group}>
      <Html
        wrapperClass="perspective-origin-top-left"
        calculatePosition={(_, __, size) => [size.width / 2, size.height / 2]}
        className="invisible absolute top-0 left-0 origin-top-left"
        ref={(node) => {
          screen.current = node
          if (node) invalidate()
        }}
      >
        {children}
      </Html>
    </group>
  )
}

function roundedRect(width: number, height: number, radius: number) {
  const shape = new Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function Led({
  position,
  color,
  on,
  powered,
}: {
  position: [number, number, number]
  color: string
  on: boolean
  powered: boolean
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.008, 12, 12]} />
      <meshStandardMaterial
        color={powered ? color : '#141414'}
        emissive={powered ? color : '#000000'}
        emissiveIntensity={on ? 3 : powered ? 0.08 : 0}
        roughness={0.3}
      />
    </mesh>
  )
}

function FilterButtons({ powered }: { powered: boolean }) {
  const active = useSetting('monitor')
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const shape = useMemo(() => roundedRect(scene.buttons.size[0], scene.buttons.size[1], scene.buttons.radius), [])
  const [x, y, z] = scene.buttons.first
  return (
    <group>
      {monitorFilters.map((t, i) => (
        <group key={t.key} position={[x + i * scene.buttons.step, y, z]}>
          <mesh
            onClick={(e) => {
              if (!powered) return
              e.stopPropagation()
              buttonClick()
              setSetting('monitor', t.key)
            }}
            onPointerOver={() => setHovered(powered)}
            onPointerOut={() => setHovered(false)}
          >
            <shapeGeometry args={[shape]} />
            <meshBasicMaterial visible={scene.debug} color="#ff00ff" transparent opacity={0.6} depthWrite={false} />
          </mesh>
          <Led position={[0, scene.buttons.led, 0]} color={t.led} on={powered && active === t.key} powered={powered} />
        </group>
      ))}
    </group>
  )
}

function deskMaterial(name: string, material: Material) {
  if (name.includes('CRT_Screen')) {
    return new MeshStandardMaterial({ color: '#666666', metalness: 1, roughness: 0.04, envMapIntensity: 3 })
  }
  if (!(material instanceof MeshStandardMaterial)) return material
  // The model exports the case as transparent, letting the rear panel show through the side.
  if (name === 'Desktop_PC_DesktopPC_0') {
    const cabinet = material.clone()
    cabinet.transparent = false
    cabinet.depthWrite = true
    return cabinet
  }
  // The tiny cup was the only transmissive mesh, forcing a second render of the room.
  if (name.startsWith('Cup_')) {
    return new MeshStandardMaterial({ map: material.map, color: material.color, side: material.side, roughness: 0.75 })
  }
  if (/^TR[1-9]_/.test(name)) return printedMaterial(material, 'box')
  return /^(pCube[123]|CD)_/.test(name) ? printedMaterial(material, 'disc') : material
}

function DeskMaterials({ model, light }: { model: Group; light: boolean }) {
  const gl = useThree((state) => state.gl)
  useLayoutEffect(() => {
    const max = Math.min(light ? 2 : 4, gl.capabilities.getMaxAnisotropy())
    const restore: (() => void)[] = []
    model.traverse((node) => {
      const mesh = node as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = mesh.receiveShadow = !light
      const original = mesh.material
      const materials = Array.isArray(original) ? original : [original]
      const next = materials.map((material) => {
        const result = deskMaterial(mesh.name, material)
        const map = result instanceof MeshStandardMaterial && result.map
        if (map && map.anisotropy !== max) {
          map.anisotropy = max
          map.needsUpdate = true
        }
        return result
      })
      mesh.material = Array.isArray(original) ? next : next[0]
      restore.push(() => {
        mesh.material = original
        next.forEach((material, i) => {
          if (material !== materials[i]) material.dispose()
        })
      })
    })
    return () => restore.forEach((reset) => reset())
  }, [model, light, gl])
  return null
}

function PowerButton({ on, toggle }: { on: boolean; toggle: () => void }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  return (
    <group>
      <mesh
        position={scene.power.button}
        scale={[...scene.power.size, 1]}
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <circleGeometry args={[0.5, 32]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <mesh position={scene.power.led}>
        <sphereGeometry args={[0.009, 12, 12]} />
        <meshStandardMaterial
          color={on ? '#9dff9f' : '#1a1f1a'}
          emissive={on ? '#39ff14' : '#000000'}
          emissiveIntensity={on ? 3 : 0}
          roughness={0.3}
        />
      </mesh>
    </group>
  )
}

// The room never moves. Keep the depth and blur passes out of the camera loop.
const RoomShadows = memo(function RoomShadows() {
  return (
    <>
      <BakeShadows />
      <ContactShadows position-y={scene.floor} scale={5} blur={3} frames={1} />
    </>
  )
})

export default function Scene({ children }: React.PropsWithChildren) {
  const mobile = useMobile()
  const performanceMode = useSetting('deskQuality') === 'performance'
  const light = mobile || performanceMode
  const portrait = usePortrait()
  const zoom = portrait ? scene.portrait.zoom : 1
  const controls = useRef<ComponentRef<typeof CameraControls>>(null)
  const [power, setPower] = useState<'boot' | 'on' | 'off'>('boot')
  const on = power !== 'off'
  const glow = useSetting('appearance') === 'dark' ? '#9fb0ff' : '#fff1d6'
  const filter = monitorFilter(useSetting('monitor')).filter
  const model = useGLTF(light ? scene.mobileFile : scene.file)

  return (
    <Canvas
      key={light ? 'light' : 'full'}
      className="touch-none"
      camera={scene.camera}
      shadows={!light}
      frameloop="demand"
      dpr={0.5}
      gl={{ powerPreference: mobile ? 'low-power' : 'high-performance', antialias: !light, alpha: false }}
    >
      <color attach="background" args={[scene.background]} />

      <Frame portrait={portrait} />
      <Wall light={light} z={scene.wall.z} floor={scene.floor} color={scene.wall.color} />

      <DeskMaterials model={model.scene} light={light} />
      <Center>
        <primitive object={model.scene} scale={scene.scale} rotation={scene.rotation}>
          <Monitor>
            <div
              className={`rounded-lg power-${power}`}
              data-light={light || undefined}
              style={{ width: scene.screen.width, height: scene.screen.height, filter, transition: 'filter 0.25s' }}
              onPointerEnter={() => {
                if (controls.current) controls.current.enableZoom = false
              }}
              onPointerLeave={() => {
                if (controls.current) controls.current.enableZoom = true
              }}
              // Dragging windows on the screen must not orbit the camera
              onPointerDown={(e) => e.stopPropagation()}
            >
              {children}
            </div>
          </Monitor>
        </primitive>
      </Center>

      <FilterButtons powered={on} />
      <PowerButton
        on={on}
        toggle={() => {
          if (on) {
            powerOff()
            pauseWinamp()
          } else powerOn()
          setPower(on ? 'off' : 'on')
        }}
      />

      <CameraControls
        light={light}
        target={scene.target}
        enablePan={false}
        ref={controls}
        minDistance={scene.distance.min * zoom}
        maxDistance={scene.distance.max * zoom}
        minPolarAngle={scene.polar.min}
        maxPolarAngle={scene.polar.max}
        minAzimuthAngle={-scene.azimuth}
        maxAzimuthAngle={scene.azimuth}
      />

      <Environment files={scene.hdr} environmentIntensity={0.35} environmentRotation={[0, scene.hdrRotation, 0]} />
      <ambientLight intensity={0.45} color="#ffffff" />
      <spotLight
        position={[1.5, 6, 4]}
        angle={0.55}
        penumbra={0.9}
        intensity={90}
        color="#ffffff"
        castShadow={!light}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-4, 2.2, 1.5]} intensity={18} distance={9} color="#ffffff" />
      <pointLight position={[4.5, 2.6, 1.8]} intensity={16} distance={9} color="#ffffff" />
      <pointLight position={[0, 1.6, 1.4]} intensity={on ? 4 : 0} distance={4} color={glow} />
      {!light && <RoomShadows />}
    </Canvas>
  )
}
