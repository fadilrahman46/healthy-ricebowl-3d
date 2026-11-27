import * as THREE from 'three'

/** Deterministic RNG so procedural food looks the same on every load. */
export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const isTouch = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches
export const isSmallScreen = () => typeof window !== 'undefined' && window.innerWidth < 768

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Lumpy chunk (fried chicken / karaage) from a displaced icosphere. */
export function chunkGeometry(seed: number, size = 0.22, squash = 0.7) {
  const g = new THREE.IcosahedronGeometry(size, 3)
  const r = rng(seed)
  const offs = Array.from({ length: 6 }, () => [r() * 6, r() * 6, r() * 6, 0.5 + r() * 1.5])
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = v.clone().normalize()
    let d = 0
    for (const [a, b, c, f] of offs) d += Math.sin(n.x * 4 * f + a) * Math.sin(n.y * 4 * f + b) * Math.sin(n.z * 4 * f + c)
    d = 1 + d * 0.09 + (r() - 0.5) * 0.04
    v.multiplyScalar(d)
    v.y *= squash
    v.x *= 1.15
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/** Simple curved leaf (basil / daun jeruk). */
export function leafGeometry(len = 0.4, width = 0.16, bend = 0.08) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(width, len * 0.25, width * 0.9, len * 0.7, 0, len)
  s.bezierCurveTo(-width * 0.9, len * 0.7, -width, len * 0.25, 0, 0)
  const g = new THREE.ShapeGeometry(s, 10)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    p.setZ(i, Math.abs(x) * bend * 4 + Math.sin((y / len) * Math.PI) * bend)
  }
  g.rotateX(-Math.PI / 2)
  g.computeVertexNormals()
  return g
}

function canvasTex(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  draw(ctx, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat, repeat)
  }
  return t
}

const cache = new Map<string, THREE.Texture>()
const cached = (key: string, make: () => THREE.Texture) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)!
}

/** Woven rattan placemat seen in the brand's product photography. */
export const rattanTexture = () =>
  cached('rattan', () =>
    canvasTex(512, (ctx, s) => {
      const cx = s / 2
      ctx.fillStyle = '#6b4a2b'
      ctx.fillRect(0, 0, s, s)
      const r = rng(7)
      for (let ring = 6; ring < cx; ring += 7) {
        for (let a = 0; a < Math.PI * 2; a += 0.09) {
          const shade = 120 + r() * 60 + ((Math.floor(a / 0.09) + ring) % 2) * 25
          ctx.strokeStyle = `rgb(${shade},${shade * 0.72},${shade * 0.45})`
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.arc(cx, cx, ring, a, a + 0.07)
          ctx.stroke()
        }
      }
    }),
  )

/** Kraft paper for the snack box. */
export const kraftTexture = () =>
  cached('kraft', () =>
    canvasTex(
      256,
      (ctx, s) => {
        ctx.fillStyle = '#c8a073'
        ctx.fillRect(0, 0, s, s)
        const r = rng(3)
        for (let i = 0; i < 2500; i++) {
          const l = r() * 40 - 20
          ctx.fillStyle = `rgba(${120 + l},${85 + l},${50 + l},${0.15 + r() * 0.15})`
          ctx.fillRect(r() * s, r() * s, 1 + r() * 6, 1)
        }
      },
      2,
    ),
  )

/** Kimbab slice face: seaweed ring, rice, colourful fillings. */
export const kimbabTexture = () =>
  cached('kimbab', () =>
    canvasTex(256, (ctx, s) => {
      const c = s / 2
      ctx.fillStyle = '#151a12'
      ctx.beginPath()
      ctx.arc(c, c, c, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f3efe6'
      ctx.beginPath()
      ctx.arc(c, c, c * 0.9, 0, Math.PI * 2)
      ctx.fill()
      const r = rng(11)
      for (let i = 0; i < 260; i++) {
        const a = r() * Math.PI * 2
        const d = r() * c * 0.85
        ctx.fillStyle = r() > 0.5 ? '#ffffff' : '#dcd6c8'
        ctx.beginPath()
        ctx.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, 6, 3, r() * 3, 0, Math.PI * 2)
        ctx.fill()
      }
      const blob = (x: number, y: number, w: number, h: number, col: string) => {
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.roundRect(c + x - w / 2, c + y - h / 2, w, h, 6)
        ctx.fill()
      }
      blob(-28, -22, 34, 22, '#f2c230') // egg
      blob(24, -24, 30, 20, '#e8742a') // carrot
      blob(-26, 26, 30, 22, '#3f8f3a') // spinach
      blob(26, 24, 30, 22, '#8a4b2a') // ayam oriental
      blob(0, 0, 28, 28, '#c9543a') // crab stick
    }),
  )

export const logoTexture = () =>
  cached('logo', () => {
    const t = new THREE.TextureLoader().load('./img/logo.webp')
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
