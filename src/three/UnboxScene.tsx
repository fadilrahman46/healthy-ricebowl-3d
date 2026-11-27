import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage } from './Stage'
import { SnackBox } from './SnackBox'
import type { BoxSize } from './SnackBox'

const DIST: Record<BoxSize, number> = { xs: 3.6, s: 3.9, m: 4.5, b: 5.5 }

/** Pulls the camera back for bigger boxes, closer when opened. */
function CameraRig({ size, open }: { size: BoxSize; open: boolean }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.Camera; controls: { target: THREE.Vector3 } | null }
  useFrame((_, dt) => {
    const want = DIST[size] * (open ? 0.92 : 1)
    const target = controls?.target ?? new THREE.Vector3(0, 0.3, 0)
    const dir = camera.position.clone().sub(target)
    const len = THREE.MathUtils.damp(dir.length(), want, 3, dt)
    camera.position.copy(target).add(dir.setLength(len))
  })
  return null
}

export default function UnboxScene({ active, size, open }: { active: boolean; size: BoxSize; open: boolean }) {
  return (
    <Stage active={active} camera={[0, 3.2, 3.4]} target={[0, 0.3, 0]} autoRotate={!open} maxPolar={1.2} shadowScale={8}>
      <SnackBox size={size} open={open} />
      <CameraRig size={size} open={open} />
    </Stage>
  )
}
