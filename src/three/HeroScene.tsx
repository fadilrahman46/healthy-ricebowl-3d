import { Stage, PopIn } from './Stage'
import { Bowl } from './Bowl'
import type { Topping } from './Bowl'
import type { RiceStyle } from '../data/catalog'
import type { Hotspot, IngredientId } from '../data/nutrition'

export interface HeroSceneProps {
  active: boolean
  rice: RiceStyle
  topping: Topping
  hotspots: Hotspot[]
  selected: IngredientId | null
  onSelect: (id: IngredientId | null) => void
}

export default function HeroScene({ active, rice, topping, hotspots, selected, onSelect }: HeroSceneProps) {
  return (
    <Stage active={active} autoRotate={!selected} camera={[0, 3.3, 4.6]} target={[0, 0.75, 0]} onMiss={() => onSelect(null)}>
      <PopIn trigger={rice + topping}>
        <Bowl rice={rice} topping={topping} hotspots={hotspots} active={selected} onSelect={onSelect} />
      </PopIn>
    </Stage>
  )
}
