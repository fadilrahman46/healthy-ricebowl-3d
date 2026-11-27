import { useLayoutEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { RiceStyle } from '../data/catalog'
import type { Hotspot, IngredientId } from '../data/nutrition'
import { chunkGeometry, isSmallScreen, leafGeometry, rattanTexture, rng } from './util'

export type Topping = 'oriental' | 'sambal' | 'pokpok'

interface Item {
  p: [number, number, number]
  r?: [number, number, number]
  s?: number | [number, number, number]
  c?: string
}

/** Instanced scatter — one draw call per ingredient type. */
function Scatter({ geometry, material, items }: { geometry: THREE.BufferGeometry; material: THREE.Material; items: Item[] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const col = new THREE.Color()
    items.forEach((it, i) => {
      e.set(...(it.r ?? [0, 0, 0]))
      q.setFromEuler(e)
      const s = typeof it.s === 'number' ? [it.s, it.s, it.s] : (it.s ?? [1, 1, 1])
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...(s as [number, number, number])))
      ref.current.setMatrixAt(i, m)
      if (it.c) ref.current.setColorAt(i, col.set(it.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow receiveShadow />
}

/** Lifts & pulses an ingredient group when its hotspot is active. */
function Part({ active, children }: { active: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame((state, dt) => {
    const g = ref.current
    g.position.y = THREE.MathUtils.damp(g.position.y, active ? 0.16 : 0, 6, dt)
    const s = active ? 1.03 + Math.sin(state.clock.elapsedTime * 5) * 0.02 : 1
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 8, dt))
  })
  return <group ref={ref}>{children}</group>
}

const RICE_PALETTE: Record<RiceStyle, { base: string; grains: [string, number][] }> = {
  putih: { base: '#efe9dc', grains: [['#fbf8f1', 0.6], ['#ece5d6', 0.4]] },
  daunjeruk: { base: '#ebe6d6', grains: [['#faf7ee', 0.55], ['#e9e3d2', 0.33], ['#4f7d2e', 0.12]] },
  merah: { base: '#8c4a40', grains: [['#9b4b42', 0.45], ['#7a3530', 0.35], ['#c9a79a', 0.2]] },
  liwet: { base: '#e6dcc0', grains: [['#f1e8cf', 0.55], ['#dccfa9', 0.3], ['#6b4a2b', 0.08], ['#5d7d34', 0.07]] },
}

const pick = (r: () => number, pal: [string, number][]) => {
  let x = r()
  for (const [c, w] of pal) {
    if ((x -= w) <= 0) return c
  }
  return pal[0][0]
}

const riceY = (rad: number) => 0.72 + 0.28 * (1 - (rad / 1.5) ** 2)

const HOTSPOT_POS: Record<IngredientId, [number, number, number]> = {
  rice: [1.05, 1.0, 0.55],
  protein: [0.05, 1.5, 0.1],
  veggie: [-1.05, 1.05, -0.35],
  sauce: [0.55, 1.45, -0.5],
}

export interface BowlProps {
  rice?: RiceStyle
  topping?: Topping
  hotspots?: Hotspot[]
  active?: IngredientId | null
  onSelect?: (id: IngredientId | null) => void
}

export function Bowl({ rice = 'putih', topping = 'oriental', hotspots, active = null, onSelect }: BowlProps) {
  const small = isSmallScreen()

  const bowlGeo = useMemo(() => {
    const pts = [
      [0, 0.14], [0.7, 0.16], [1.15, 0.3], [1.45, 0.6], [1.6, 0.95], [1.64, 1.0], [1.7, 0.99], [1.72, 0.95],
      [1.6, 0.58], [1.3, 0.25], [0.95, 0.08], [0.85, 0.0], [0.6, 0.0], [0, 0.03],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 72)
  }, [])

  const mats = useMemo(
    () => ({
      bowl: new THREE.MeshStandardMaterial({ color: '#8d5a3a', roughness: 0.45, metalness: 0.02, side: THREE.DoubleSide }),
      mat: new THREE.MeshStandardMaterial({ map: rattanTexture(), roughness: 0.9 }),
      grain: new THREE.MeshStandardMaterial({ roughness: 0.55 }),
      base: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
      chickenGlaze: new THREE.MeshPhysicalMaterial({ color: '#b5541f', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }),
      chickenFried: new THREE.MeshStandardMaterial({ color: '#d39446', roughness: 0.85 }),
      sesame: new THREE.MeshStandardMaterial({ color: '#f5ead2', roughness: 0.6 }),
      corn: new THREE.MeshPhysicalMaterial({ color: '#f2c230', roughness: 0.3, clearcoat: 0.6 }),
      carrot: new THREE.MeshStandardMaterial({ color: '#e8742a', roughness: 0.5 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#3f7d2c', roughness: 0.45, side: THREE.DoubleSide }),
      shallot: new THREE.MeshStandardMaterial({ color: '#9a5a26', roughness: 0.8 }),
      sambal: new THREE.MeshPhysicalMaterial({ color: '#b8281a', roughness: 0.4, clearcoat: 0.8 }),
      drizzle: new THREE.MeshPhysicalMaterial({ color: '#7d2e10', roughness: 0.25, clearcoat: 1 }),
    }),
    [],
  )

  useLayoutEffect(() => {
    mats.base.color.set(RICE_PALETTE[rice].base)
  }, [rice, mats])

  const geos = useMemo(
    () => ({
      grain: new THREE.CapsuleGeometry(0.022, 0.05, 2, 6),
      chunks: Array.from({ length: 4 }, (_, i) => chunkGeometry(i + 3)),
      sesame: new THREE.SphereGeometry(0.012, 5, 4),
      corn: new THREE.SphereGeometry(0.055, 10, 8),
      carrot: new THREE.BoxGeometry(0.09, 0.09, 0.09),
      leaf: leafGeometry(0.42, 0.15, 0.06),
      lime: leafGeometry(0.3, 0.1, 0.03),
      shallot: new THREE.BoxGeometry(0.05, 0.008, 0.03),
    }),
    [],
  )

  const grains = useMemo<Item[]>(() => {
    const r = rng(42)
    const n = small ? 900 : 1600
    return Array.from({ length: n }, () => {
      const rad = Math.sqrt(r()) * 1.47
      const a = r() * Math.PI * 2
      return {
        p: [Math.cos(a) * rad, riceY(rad) + 0.01 + r() * 0.03, Math.sin(a) * rad],
        r: [r() * 3, r() * 3, r() * 3],
        c: pick(r, RICE_PALETTE[rice].grains),
      }
    })
  }, [rice, small])

  const chicken = useMemo(() => {
    const r = rng(9)
    const n = topping === 'pokpok' ? 3 : 7
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + r() * 0.4
      const d = i === 0 ? 0 : 0.32 + r() * 0.2
      const x = Math.cos(a) * d + 0.05
      const z = Math.sin(a) * d
      return {
        geo: geos.chunks[i % 4],
        p: [x, riceY(Math.hypot(x, z)) + 0.1 + (i === 0 ? 0.08 : 0), z] as [number, number, number],
        r: [r() * 0.6, r() * 6, r() * 0.6] as [number, number, number],
        s: topping === 'pokpok' ? 1.6 : 0.9 + r() * 0.3,
      }
    })
  }, [geos, topping])

  const sesame = useMemo<Item[]>(() => {
    if (topping !== 'oriental') return []
    const r = rng(5)
    return Array.from({ length: 90 }, () => {
      const rad = Math.sqrt(r()) * 0.6
      const a = r() * Math.PI * 2
      return { p: [Math.cos(a) * rad + 0.05, 1.2 + r() * 0.08, Math.sin(a) * rad], r: [r() * 3, r() * 3, 0], s: [1, 0.5, 1.6] }
    })
  }, [topping])

  const veg = useMemo(() => {
    const r = rng(77)
    const corn: Item[] = []
    const carrot: Item[] = []
    for (let i = 0; i < 18; i++) {
      const a = Math.PI * 0.75 + r() * Math.PI * 0.9
      const d = 0.95 + r() * 0.4
      corn.push({ p: [Math.cos(a) * d, riceY(d) + 0.05, Math.sin(a) * d], r: [r(), r(), r()], s: [1, 0.85, 1.1] })
    }
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * 0.2 + r() * Math.PI * 0.7
      const d = 0.95 + r() * 0.4
      carrot.push({ p: [Math.cos(a) * d, riceY(d) + 0.05, Math.sin(a) * d], r: [r() * 3, r() * 3, r() * 3], s: 0.8 + r() * 0.5 })
    }
    return { corn, carrot }
  }, [])

  const leaves = useMemo<Item[]>(() => {
    const r = rng(21)
    return Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + r() * 0.5
      const d = 0.2 + r() * 0.45
      return { p: [Math.cos(a) * d, 1.22 + r() * 0.06, Math.sin(a) * d], r: [-0.25 + r() * 0.5, a + Math.PI / 2, (r() - 0.5) * 0.4] }
    })
  }, [])

  const limeLeaves = useMemo<Item[]>(() => {
    if (rice !== 'daunjeruk' && rice !== 'liwet') return []
    const r = rng(31)
    return Array.from({ length: 10 }, () => {
      const a = r() * Math.PI * 2
      const d = 0.8 + r() * 0.6
      return { p: [Math.cos(a) * d, riceY(d) + 0.04, Math.sin(a) * d], r: [0, r() * 6, 0], s: 0.6 }
    })
  }, [rice])

  const shallots = useMemo<Item[]>(() => {
    const r = rng(13)
    return Array.from({ length: 50 }, () => {
      const rad = Math.sqrt(r()) * 0.7
      const a = r() * Math.PI * 2
      return { p: [Math.cos(a) * rad, 1.18 + r() * 0.1, Math.sin(a) * rad], r: [r() * 3, r() * 3, r() * 3] }
    })
  }, [])

  const drizzleGeo = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      pts.push(new THREE.Vector3(-0.6 + t * 1.25, 1.26 + Math.sin(t * 9) * 0.03, Math.sin(t * Math.PI * 4) * 0.35))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.022, 6, false)
  }, [])

  return (
    <group>
      {/* rattan placemat */}
      <mesh position={[0, -0.03, 0]} receiveShadow material={mats.mat}>
        <cylinderGeometry args={[2.35, 2.35, 0.05, 72]} />
      </mesh>

      {/* ceramic bowl */}
      <mesh geometry={bowlGeo} material={mats.bowl} castShadow receiveShadow />

      <Part active={active === 'rice'}>
        <mesh position={[0, 0.72, 0]} scale={[1.49, 0.28, 1.49]} material={mats.base}>
          <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <Scatter geometry={geos.grain} material={mats.grain} items={grains} />
        {limeLeaves.length > 0 && <Scatter geometry={geos.lime} material={mats.leaf} items={limeLeaves} />}
      </Part>

      <Part active={active === 'protein'}>
        {chicken.map((c, i) => (
          <mesh
            key={i}
            geometry={c.geo}
            material={topping === 'oriental' ? mats.chickenGlaze : mats.chickenFried}
            position={c.p}
            rotation={c.r}
            scale={c.s}
            castShadow
          />
        ))}
        {sesame.length > 0 && <Scatter geometry={geos.sesame} material={mats.sesame} items={sesame} />}
        <Scatter geometry={geos.shallot} material={mats.shallot} items={shallots} />
      </Part>

      <Part active={active === 'veggie'}>
        <Scatter geometry={geos.corn} material={mats.corn} items={veg.corn} />
        <Scatter geometry={geos.carrot} material={mats.carrot} items={veg.carrot} />
        <Scatter geometry={geos.leaf} material={mats.leaf} items={leaves} />
      </Part>

      <Part active={active === 'sauce'}>
        {topping === 'oriental' ? (
          <mesh geometry={drizzleGeo} material={mats.drizzle} />
        ) : (
          <mesh position={[-0.75, 0.98, 0.65]} scale={[0.32, 0.14, 0.28]} material={mats.sambal} castShadow>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
        )}
      </Part>

      {hotspots?.map((h) => (
        <Html key={h.id} position={HOTSPOT_POS[h.id]} center zIndexRange={[20, 0]}>
          <button
            className={`hotspot ${active === h.id ? 'is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              onSelect?.(active === h.id ? null : h.id)
            }}
            aria-label={`${h.label}: ${h.benefit}`}
          >
            <span className="hotspot-dot">{h.icon}</span>
            <span className="hotspot-label">{h.benefit}</span>
          </button>
        </Html>
      ))}
    </group>
  )
}
