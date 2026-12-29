import { DirectionProvider, useDirection, useLocale } from '@/components/ui/direction'

function Greeting() {
  const direction = useDirection()
  const { locale } = useLocale()
  return <p lang={locale} dir={direction()} class="rounded-md border p-4">مرحباً بكم</p>
}

export default function DirectionDemo() {
  return <DirectionProvider locale="ar"><Greeting /></DirectionProvider>
}
