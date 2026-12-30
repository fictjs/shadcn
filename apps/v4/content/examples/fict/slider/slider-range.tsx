import { Slider } from '@/components/ui/slider'

export default function SliderRangeExample() {
  return (
    <Slider aria-label="Price range" defaultValue={[25, 50]} min={0} max={100} step={5} />
  )
}
