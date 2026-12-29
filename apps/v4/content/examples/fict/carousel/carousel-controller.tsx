import { Button } from '@/components/ui/button'
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, createCarouselController,
} from '@/components/ui/carousel'

export default function CarouselControllerDemo() {
  const controller = createCarouselController()
  return (
    <div class="grid w-72 gap-3">
      <Carousel controller={controller} aria-label="Destinations">
        <CarouselContent>
          {['Berlin', 'Seoul', 'Cairo'].map(city => (
            <CarouselItem key={city}><div class="grid h-40 place-items-center rounded-xl border bg-muted text-xl">{city}</div></CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <div class="flex items-center justify-between gap-4">
        <Button variant="outline" size="sm" onClick={() => controller.setPage(1)}>First</Button>
        <output>{controller.getPage()} / {controller.getPageCount() ?? 3}</output>
        <Button variant="outline" size="sm" onClick={() => controller.setPage(3)}>Last</Button>
      </div>
    </div>
  )
}
