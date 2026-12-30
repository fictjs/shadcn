import { createSignal } from 'fict/advanced'
import { Slider } from '@/components/ui/slider'

export default function SliderValues() {
  const volume = createSignal(5)
  const range = createSignal([10, 40])
  const status = createSignal('')
  const saved = createSignal('')
  return (
    <form>
      <Slider name="volume" aria-label="Volume" minValue={2} maxValue={8} step={3} value={volume}
        onChange={next => volume(next)} onChangeEnd={next => saved(next.toFixed(1))} />
      <Slider aria-label="Price" minValue={0} maxValue={50} value={range()} onChange={next => range(next)}
        onChangeEnd={values => status(values.join('-'))} />
      <Slider aria-label="Temperature" defaultValue={0} minValue={-5} maxValue={10} onChange={n => saved(n.toFixed(1))} />
      <Slider aria-label="Power" isDisabled defaultValue={[25]} />
      <output>{saved()}|{status()}|{volume()}|{range().join(',')}</output>
    </form>
  )
}
