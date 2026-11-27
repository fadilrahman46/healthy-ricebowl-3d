import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { kimbabTexture, kraftTexture, logoTexture, rng } from './util'

export type BoxSize = 'xs' | 's' | 'm' | 'b'

/** Box contents follow the brand's menu board (Package XS → Big). */
const SPEC: Record<BoxSize, { w: number; d: number; rolls: number; slices: number; dimsum: number; cups: number }> = {
  xs: { w: 1.7, d: 1.15, rolls: 1, slices: 5, dimsum: 2, cups: 0 },
  s: { w: 2.0, d: 1.3, rolls: 1, slices: 5, dimsum: 4, cups: 1 },
  m: { w: 2.5, d: 1.6, rolls: 1, slices: 9, dimsum: 6, cups: 2 },
  b: { w: 3.2, d: 2.1, rolls: 2, slices: 11, dimsum: 9, cups: 2 },
}

const H = 0.5
const T = 0.03

function Dimsum({ position, mentai, seed }: { position: [number, number, number]; mentai: boolean; seed: number }) {
  const { wrap, mats } = useMemo(() => {
    const pts = [
      [0, 0], [0.17, 0], [0.19, 0.04], [0.2, 0.16], [0.18, 0.24], [0.21, 0.27], [0.15, 0.25], [0, 0.24],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    const g = new THREE.LatheGeometry(pts, 40)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      if (y > 0.2) {
        const a = Math.atan2(p.getZ(i), p.getX(i))
        const k = 1 + Math.sin(a * 10 + seed) * 0.08
        p.setX(i, p.getX(i) * k)
        p.setZ(i, p.getZ(i) * k)
        p.setY(i, y + Math.sin(a * 10) * 0.012)
      }
    }
    g.computeVertexNormals()
    return {
      wrap: g,
      mats: {
        wrap: new THREE.MeshPhysicalMaterial({ color: '#f1cf5e', roughness: 0.35, clearcoat: 0.5, side: THREE.DoubleSide }),
        fill: new THREE.MeshStandardMaterial({ color: '#d79a74', roughness: 0.7 }),
        top: new THREE.MeshPhysicalMaterial({ color: mentai ? '#f39a4a' : '#e8742a', roughness: 0.3, clearcoat: 0.7 }),
      },
    }
  }, [mentai, seed])
  return (
    <group position={position} rotation={[0, seed, 0]}>
      <mesh geometry={wrap} material={mats.wrap} castShadow />
      <mesh position={[0, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.fill}>
        <circleGeometry args={[0.15, 24]} />
      </mesh>
      <mesh position={[0, 0.26, 0]} scale={mentai ? [0.11, 0.05, 0.11] : [0.06, 0.03, 0.06]} material={mats.top}>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
    </group>
  )
}

function KimbabRow({ slices, position }: { slices: number; position: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const { geo, mats, sauce } = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.15, 0.15, 0.16, 28)
    const side = new THREE.MeshStandardMaterial({ color: '#1a2016', roughness: 0.75 })
    const cap = new THREE.MeshStandardMaterial({ map: kimbabTexture(), roughness: 0.7 })
    const len = slices * 0.21
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= slices * 4; i++) {
      const t = i / (slices * 4)
      pts.push(new THREE.Vector3(-len / 2 + t * len, 0.11 + Math.sin(t * 40) * 0.005, Math.sin(t * Math.PI * slices * 1.5) * 0.09))
    }
    const sauce = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), slices * 24, 0.018, 6, false)
    return { geo, mats: [side, cap, cap], sauce }
  }, [slices])

  useLayoutEffect(() => {
    const r = rng(slices)
    const m = new THREE.Matrix4()
    for (let i = 0; i < slices; i++) {
      const x = (i - (slices - 1) / 2) * 0.21
      m.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.15, r() * 6, (r() - 0.5) * 0.25))
      m.setPosition(x, 0.02, 0)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [slices])

  return (
    <group position={position}>
      <instancedMesh ref={ref} args={[geo, mats, slices]} castShadow />
      <mesh geometry={sauce}>
        <meshPhysicalMaterial color="#f08a3c" roughness={0.3} clearcoat={0.8} />
      </mesh>
    </group>
  )
}

function Lettuce({ w, d }: { w: number; d: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w - 0.1, d - 0.1, 24, 16)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      p.setZ(i, Math.sin(x * 9) * Math.cos(y * 11) * 0.035 + Math.sin(x * 23 + y * 17) * 0.015)
    }
    g.computeVertexNormals()
    g.rotateX(-Math.PI / 2)
    return g
  }, [w, d])
  return (
    <mesh geometry={geo} position={[0, 0.06, 0]} receiveShadow>
      <meshStandardMaterial color="#79b84e" roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
  )
}

export function SnackBox({ size = 'm', open = false, mentai = true }: { size?: BoxSize; open?: boolean; mentai?: boolean }) {
  const spec = SPEC[size]
  const lid = useRef<THREE.Group>(null!)
  const contents = useRef<THREE.Group>(null!)
  const kraft = useMemo(() => new THREE.MeshStandardMaterial({ map: kraftTexture(), roughness: 0.85 }), [])
  const logoMat = useMemo(() => new THREE.MeshStandardMaterial({ map: logoTexture(), roughness: 0.6, transparent: true }), [])

  useFrame((_, dt) => {
    const target = open ? -2.05 : 0
    lid.current.rotation.x = THREE.MathUtils.damp(lid.current.rotation.x, target, 3.2, dt)
    lid.current.position.y = THREE.MathUtils.damp(lid.current.position.y, H + (open ? 0.12 : 0), 3, dt)
    const s = open ? 1 : 0.92
    contents.current.scale.setScalar(THREE.MathUtils.damp(contents.current.scale.x, s, 4, dt))
  })

  const { w, d } = spec
  const layout = useMemo(() => {
    const rows: [number, number, number][] = []
    const rowZ = spec.rolls === 2 ? [-d / 2 + 0.3, -d / 2 + 0.66] : [-d / 2 + 0.3]
    rowZ.forEach((z) => rows.push([0, 0.08, z]))
    const dims: [number, number, number][] = []
    const startZ = rowZ[rowZ.length - 1] + 0.42
    const availD = d / 2 - 0.15 - startZ
    const perRow = spec.dimsum <= 2 ? 2 : spec.dimsum <= 4 ? 4 : spec.dimsum <= 6 ? 3 : spec.cups ? 4 : 5
    const nRows = Math.ceil(spec.dimsum / perRow)
    for (let i = 0; i < spec.dimsum; i++) {
      const row = Math.floor(i / perRow)
      const col = i % perRow
      const inRow = Math.min(perRow, spec.dimsum - row * perRow)
      const usableW = spec.cups ? w - 0.85 : w - 0.3
      const x = -w / 2 + 0.2 + (usableW / inRow) * (col + 0.5)
      const z = startZ + (nRows === 1 ? availD / 2 : (availD / Math.max(nRows - 1, 1)) * row)
      dims.push([x, 0.07, z])
    }
    return { rows, dims }
  }, [spec, w, d])

  return (
    <group>
      {/* box body */}
      <mesh position={[0, T / 2, 0]} material={kraft} receiveShadow castShadow>
        <boxGeometry args={[w, T, d]} />
      </mesh>
      {[
        [0, H / 2, d / 2, w, H, T],
        [0, H / 2, -d / 2, w, H, T],
        [w / 2, H / 2, 0, T, H, d],
        [-w / 2, H / 2, 0, T, H, d],
      ].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, y, z]} material={kraft} castShadow receiveShadow>
          <boxGeometry args={[sx, sy, sz]} />
        </mesh>
      ))}

      <group ref={contents}>
        <Lettuce w={w} d={d} />
        {layout.rows.map((p, i) => (
          <KimbabRow key={`${size}-${i}`} slices={spec.slices} position={p} />
        ))}
        {layout.dims.map((p, i) => (
          <Dimsum key={`${size}-d${i}`} position={p} mentai={mentai && i % 2 === 1} seed={i * 1.7} />
        ))}
        {Array.from({ length: spec.cups }).map((_, i) => (
          <group key={i} position={[w / 2 - 0.35, 0.06, d / 2 - 0.35 - i * 0.42]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.16, 0.13, 0.16, 24]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.55} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.145, 0.13, 0.1, 24]} />
              <meshPhysicalMaterial color={i === 0 ? '#d8321f' : '#f4ead0'} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
        ))}
        {open && <Sparkles count={30} scale={[w, 1, d]} position={[0, 0.7, 0]} size={3} speed={0.4} color="#ffd38a" />}
      </group>

      {/* hinged lid */}
      <group ref={lid} position={[0, H, -d / 2]}>
        <group position={[0, 0, d / 2]}>
          <mesh material={kraft} castShadow>
            <boxGeometry args={[w + 0.06, T, d + 0.06]} />
          </mesh>
          {[
            [0, -0.06, d / 2 + 0.03, w + 0.06, 0.12, T],
            [w / 2 + 0.03, -0.06, 0, T, 0.12, d + 0.06],
            [-w / 2 - 0.03, -0.06, 0, T, 0.12, d + 0.06],
          ].map(([x, y, z, sx, sy, sz], i) => (
            <mesh key={i} position={[x, y, z]} material={kraft}>
              <boxGeometry args={[sx, sy, sz]} />
            </mesh>
          ))}
          <mesh position={[0, T / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={logoMat}>
            <circleGeometry args={[Math.min(w, d) * 0.28, 48]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
