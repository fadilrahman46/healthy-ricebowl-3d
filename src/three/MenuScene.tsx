import { Stage, PopIn } from './Stage'
import { Bowl } from './Bowl'
import type { Topping } from './Bowl'
import { SnackBox } from './SnackBox'
import type { BoxSize } from './SnackBox'
import type { RiceStyle } from '../data/catalog'

export type MenuView =
  | { kind: 'bowl'; rice: RiceStyle; topping: Topping; key: string }
  | { kind: 'box'; size: BoxSize; key: string }

export default function MenuScene({ active, view }: { active: boolean; view: MenuView }) {
  const isBox = view.kind === 'box'
  return (
    <Stage
      active={active}
      camera={isBox ? [0, 3.6, 3.9] : [0, 3.4, 4.7]}
      target={[0, isBox ? 0.25 : 0.7, 0]}
      shadowScale={isBox ? 6 : 7}
    >
      <PopIn trigger={view.key}>
        {view.kind === 'bowl' ? (
          <Bowl rice={view.rice} topping={view.topping} />
        ) : (
          <group scale={view.size === 'b' ? 0.95 : 1.15}>
            <SnackBox size={view.size} open />
          </group>
        )}
      </PopIn>
    </Stage>
  )
}
