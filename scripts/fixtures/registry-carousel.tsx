import { createSignal } from 'fict/advanced'
import { DirectionProvider } from '@/components/ui/direction'
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
  createCarouselController, useCarousel, type CarouselApi,
} from '@/components/ui/carousel'

function Details() {
  const context = useCarousel()
  return <output>{context.controller.getPage()} / {context.controller.getPageCount()}</output>
}

export default function CarouselFixture() {
  const controller = createCarouselController()
  const index = createSignal(0)
  const setApi = (api: CarouselApi) => {
    index(api.selectedScrollSnap())
    api.on('select', current => index(current.selectedScrollSnap()))
  }
  return (
    <div>
      <Carousel aria-label="Photos" controller={controller} setApi={setApi} style={{ width: '320px' }} opts={{ duration: 0, direction: 'rtl' }}>
        <CarouselContent style={{ display: 'flex', width: '320px', margin: 0 }}>
          {[1, 2, 3, 4].map(n => <CarouselItem key={n} style={{ flex: '0 0 160px', padding: 0 }}>{n}</CarouselItem>)}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <Details />
      </Carousel>
      <DirectionProvider dir="rtl">
        <Carousel aria-label="Inherited" style={{ width: '300px' }} opts={{ duration: 0 }}>
          <CarouselContent style={{ display: 'flex', width: '300px', margin: 0 }}>
            {[1, 2].map(n => <CarouselItem key={n} style={{ flex: '0 0 300px', padding: 0 }}>{n}</CarouselItem>)}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <Carousel aria-label="Override" dir="ltr">
          <CarouselContent><CarouselItem>One</CarouselItem></CarouselContent>
        </Carousel>
      </DirectionProvider>
      <button onClick={() => controller.setPage(3, { jump: true })}>Last</button>
      <button onClick={() => controller.play()}>Play</button>
      <button onClick={() => controller.pause()}>Pause</button>
      <span id="snap">{index()}</span>
      <span id="playing">{controller.isPlaying() ? 'yes' : 'no'}</span>
      <Carousel orientation="vertical" aria-label="Vertical" opts={{ duration: 0 }}>
        <CarouselContent style={{ display: 'flex', flexDirection: 'column', height: '100px', margin: 0 }}>
          {[1, 2, 3].map(n => <CarouselItem key={n} style={{ flex: '0 0 100px', padding: 0 }}>{n}</CarouselItem>)}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  )
}
