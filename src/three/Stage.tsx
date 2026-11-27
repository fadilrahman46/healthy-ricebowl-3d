import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { isSmallScreen } from './util'

/** Allow vertical page scrolling over the canvas on touch devices; horizontal drags rotate. */
function TouchPanY() {
  const gl = useThree((s) => s.gl)
  useFrame(() => {
    if (gl.domElement.style.touchAction !== 'pan-y') gl.domElement.style.touchAction = 'pan-y'
  })
  return null
}

/** Pop-in intro whenever `trigger` changes. */
export function PopIn({ trigger, children, y = 0 }: { trigger: unknown; children: ReactNode; y?: number }) {
  const ref = useRef<THREE.Group>(null!)
  useEffect(() => {
    if (ref.current) {
      ref.current.scale.setScalar(0.75)
      ref.current.position.y = y + 0.6
    }
  }, [trigger, y])
  useFrame((_, dt) => {
    const g = ref.current
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, 1, 6, dt))
    g.position.y = THREE.MathUtils.damp(g.position.y, y, 6, dt)
  })
  return <group ref={ref}>{children}</group>
}

export interface StageProps {
  active: boolean
  children: ReactNode
  camera?: [number, number, number]
  target?: [number, number, number]
  fov?: number
  autoRotate?: boolean
  controls?: boolean
  minPolar?: number
  maxPolar?: number
  shadowScale?: number
  onMiss?: () => void
}

export function Stage({
  active,
  children,
  camera = [0, 3.4, 4.8],
  target = [0, 0.7, 0],
  fov = 38,
  autoRotate = true,
  controls = true,
  minPolar = 0.35,
  maxPolar = 1.3,
  shadowScale = 7,
  onMiss,
}: StageProps) {
  const small = isSmallScreen()
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, small ? 1.5 : 1.75]}
      camera={{ position: camera, fov }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      onPointerMissed={onMiss}
      onCreated={({ camera: cam }) => cam.lookAt(...target)}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} color="#fff4e2" />
      <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#ffd9a8" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffe0b8" position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#d7f0c8" position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
      {children}
      <ContactShadows position={[0, -0.06, 0]} opacity={0.45} scale={shadowScale} blur={2.6} far={3} resolution={small ? 256 : 512} />
      {controls && (
        <OrbitControls
          makeDefault
          target={target}
          enableZoom={false}
          enablePan={false}
          enableDamping
          autoRotate={autoRotate}
          autoRotateSpeed={0.9}
          minPolarAngle={minPolar}
          maxPolarAngle={maxPolar}
        />
      )}
      <TouchPanY />
    </Canvas>
  )
}
