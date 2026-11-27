import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Html, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { TESTIMONIALS } from '../data/testimonials'
import { isSmallScreen } from './util'

const R = 4.3

function Wall() {
  const group = useRef<THREE.Group>(null!)
  const bubbles = useRef<(HTMLDivElement | null)[]>([])
  const gl = useThree((s) => s.gl)
  const drag = useRef({ down: false, x: 0, y: 0, vel: 0.0025, tilt: 0 })

  const items = useMemo(
    () =>
      TESTIMONIALS.map((t, i) => {
        const a = (i / TESTIMONIALS.length) * Math.PI * 2
        const y = (i % 2 === 0 ? 0.75 : -0.75) + Math.sin(i * 2.3) * 0.25
        return { t, a, y }
      }),
    [],
  )

  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'pan-y'
    el.style.cursor = 'grab'
    const d = drag.current
    const down = (e: PointerEvent) => {
      d.down = true
      d.x = e.clientX
      d.y = e.clientY
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!d.down) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      d.x = e.clientX
      d.y = e.clientY
      d.vel = dx * 0.006
      d.tilt = THREE.MathUtils.clamp(d.tilt + dy * 0.002, -0.25, 0.25)
      group.current.rotation.y += d.vel
    }
    const up = () => {
      d.down = false
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame((_, dt) => {
    const d = drag.current
    const g = group.current
    if (!d.down) {
      d.vel = THREE.MathUtils.damp(d.vel, 0.0025, 1.5, dt)
      g.rotation.y += d.vel
      d.tilt = THREE.MathUtils.damp(d.tilt, 0, 2, dt)
    }
    g.rotation.x = d.tilt
    items.forEach((it, i) => {
      const el = bubbles.current[i]
      if (!el) return
      const facing = Math.cos(it.a + g.rotation.y)
      const o = THREE.MathUtils.smoothstep(facing, -0.1, 0.6)
      el.style.opacity = String(0.08 + o * 0.92)
      el.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
    })
  })

  return (
    <group ref={group}>
      {items.map(({ t, a, y }, i) => (
        <Float key={i} speed={1.2} rotationIntensity={0.15} floatIntensity={0.5}>
          <group position={[Math.sin(a) * R, y, Math.cos(a) * R]} rotation={[0, a, 0]}>
            <Html transform distanceFactor={5} zIndexRange={[10, 0]}>
              <div
                ref={(el) => {
                  bubbles.current[i] = el
                }}
                className={`chat-bubble ${i % 3 === 2 ? 'is-out' : ''}`}
              >
                <span className="chat-tag">{t.tag}</span>
                <p>{t.text}</p>
                <span className="chat-meta">
                  {t.meta} <span className="ticks">✓✓</span>
                </span>
              </div>
            </Html>
          </group>
        </Float>
      ))}
    </group>
  )
}

export default function WallScene({ active }: { active: boolean }) {
  const small = isSmallScreen()
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, small ? 11.5 : 9.5], fov: 40 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={1} />
      <Wall />
      <Sparkles count={60} scale={[12, 5, 8]} size={2.5} speed={0.3} color="#f5c27a" opacity={0.7} />
    </Canvas>
  )
}
